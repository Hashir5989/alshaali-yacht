// Coordinates are relative to the exported frame, before the responsive crop.
const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(2.0 * p - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D frame;
uniform bool aerial;
in vec2 uv;
out vec4 result;

float luminance(vec3 rgb) {
  return dot(rgb, vec3(.2126, .7152, .0722));
}

void main() {
  vec3 src = texture(frame, uv).rgb;
  float l = luminance(src);
  // Limit edge contrast to avoid white halos on rails and windows.
  vec2 stepUV = 1.35 / vec2(textureSize(frame, 0));
  vec3 around = texture(frame, uv + vec2(stepUV.x, 0)).rgb
              + texture(frame, uv - vec2(stepUV.x, 0)).rgb
              + texture(frame, uv + vec2(0, stepUV.y)).rgb
              + texture(frame, uv - vec2(0, stepUV.y)).rgb;
  float detail = clamp(l - luminance(around) * .25, -.065, .065);
  vec3 vessel = src + .70 * detail + .045 * (l - .38);
  vec3 navy = vec3(3., 22., 48.) / 255.;
  vec3 color;
  if (aerial) {
    // The overhead camera stays centered. Widen the protected area from
    // the bow to the stern, then feather into the foamy wake.
    float x = abs(uv.x - .5);
    float width = .012 + .045 * smoothstep(.20, .37, uv.y);
    float hull = (1. - smoothstep(width, width + .016, x))
               * smoothstep(.18, .235, uv.y) * (1. - smoothstep(.79,.86,uv.y));
    float wake = smoothstep(.26,.46,uv.y) *
                 (1. - smoothstep(.055 + .15 * uv.y, .12 + .19 * uv.y, x));
    float foam = wake * smoothstep(.24,.79,l);
    // A soft highlight roll-off keeps the sun glitter from overpowering the deck.
    vec3 water = navy * (.48 + 2.55 * l / (1. + 1.8 * l*l))
               + vec3(.12,.18,.20) * l*l*l;
    water += .10 * detail;
    color = mix(water, vessel, max(hull, foam));
  } else {
    // Track the water by its cool tint below the horizon. Leave warm hull
    // highlights and spray neutral even as the camera moves around the yacht.
    float sea = smoothstep(.45,.50,uv.y) * smoothstep(.005,.09,src.b - src.r)
              * (1. - smoothstep(.44,.75,l));
    vec3 water = navy * (.48 + 2.0*l) + vec3(.55,.73,.86) * l*l;
    color = mix(vessel, water + .26 * detail, sea * .89);
  }
  result = vec4(color, 1.);
}`;

// Reuse one source-sized texture. The visible canvas handles resizing and
// continues to draw the original frames if GPU rendering is unavailable.
export function createExteriorGrade() {
  const surface = document.createElement("canvas");
  const gl = surface.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const aerial = gl.getUniformLocation(program, "aerial");
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return {
    render(image, frameNumber) {
      if (gl.isContextLost() || !gl.isProgram(program)) return image;
      const { naturalWidth: w, naturalHeight: h } = image;
      if (surface.width !== w || surface.height !== h) {
        surface.width = w;
        surface.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform1i(aerial, frameNumber <= 25);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return surface;
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
