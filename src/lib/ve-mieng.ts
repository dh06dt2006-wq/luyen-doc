/**
 * Khuôn mặt nói: mỗi khẩu hình là một ảnh dựng sẵn (public/mieng/), khi đổi khẩu hình thì kéo
 * lưới da mặt từ hình này sang hình kia bằng WebGL nên môi, hàm chuyển động liền mạch.
 * Máy không có WebGL thì chỉ đổi ảnh. Cách dựng ảnh: scripts/mieng/README.md.
 */
import MO_TA from '../mieng.json'

export type GocNhin = 'front' | 'side'
export const DU_LIEU_MIENG = MO_TA
const goc = `${import.meta.env.BASE_URL}mieng/`
export const anhMieng = (g: GocNhin, hinh: string) => `${goc}${g}-${hinh}.webp`

let luoi: Promise<ArrayBuffer> | undefined
function taiLuoi(): Promise<ArrayBuffer> {
  luoi ??= fetch(`${goc}mieng.bin`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer() })
  luoi.catch(() => { luoi = undefined })
  return luoi
}

const DINH = `
attribute vec3 a; attribute vec3 b;
uniform mediump float t; uniform vec3 goc; uniform float tiLe; uniform vec3 nhin; uniform bool nghieng; uniform bool nen;
varying vec2 ua; varying vec2 ub;
vec2 chieu(vec3 p) { return ((nghieng ? p.zy : p.xy) - nhin.xy) / nhin.z + 0.5; }
void main() {
  if (nen) { gl_Position = vec4(a.xy, 0.9, 1.0); ua = ub = a.xy * 0.5 + 0.5; return; }
  vec3 pa = a / tiLe + goc, pb = b / tiLe + goc, p = mix(pa, pb, t);
  ua = chieu(pa); ub = chieu(pb);
  gl_Position = vec4(chieu(p) * 2.0 - 1.0, nghieng ? p.x * 0.5 : (0.9 - p.z) * 0.5, 1.0);
}`
const MAU = `
precision mediump float;
varying vec2 ua; varying vec2 ub; uniform float t; uniform sampler2D anhA; uniform sampler2D anhB;
void main() { gl_FragColor = mix(texture2D(anhA, ua), texture2D(anhB, ub), t); }`

export class VeMieng {
  private gl: WebGLRenderingContext
  private ct: WebGLProgram
  private anh = new Map<string, Promise<WebGLTexture>>()
  private vt: Record<string, WebGLUniformLocation | null> = {}
  private dem: { dinh: WebGLBuffer; tam: WebGLBuffer; nen: WebGLBuffer }
  private huyRoi = false
  private kieu: GocNhin

  /** Ném lỗi nếu máy không có WebGL. */
  static async tao(canvas: HTMLCanvasElement, kieu: GocNhin): Promise<VeMieng> {
    return new VeMieng(canvas, kieu, await taiLuoi())
  }

  private constructor(canvas: HTMLCanvasElement, kieu: GocNhin, duLieu: ArrayBuffer) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
    if (!gl) throw new Error('Không có WebGL')
    this.gl = gl
    this.kieu = kieu
    const ct = gl.createProgram()!
    for (const [loai, ma] of [[gl.VERTEX_SHADER, DINH], [gl.FRAGMENT_SHADER, MAU]] as const) {
      const s = gl.createShader(loai)!
      gl.shaderSource(s, ma); gl.compileShader(s); gl.attachShader(ct, s)
    }
    gl.bindAttribLocation(ct, 0, 'a'); gl.bindAttribLocation(ct, 1, 'b')
    gl.linkProgram(ct)
    if (!gl.getProgramParameter(ct, gl.LINK_STATUS)) throw new Error(`Không dựng được khuôn mặt: ${gl.getProgramInfoLog(ct)}`)
    gl.useProgram(ct)
    this.ct = ct
    for (const n of ['t', 'goc', 'tiLe', 'nhin', 'nghieng', 'nen', 'anhA', 'anhB']) this.vt[n] = gl.getUniformLocation(ct, n)
    const dem = (kieuDem: number, d: BufferSource) => { const b = gl.createBuffer()!; gl.bindBuffer(kieuDem, b); gl.bufferData(kieuDem, d, gl.STATIC_DRAW); return b }
    const het = MO_TA.dinh * 6 * MO_TA.khauHinh.length
    this.dem = {
      dinh: dem(gl.ARRAY_BUFFER, new Uint8Array(duLieu, 0, het)),
      tam: dem(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(duLieu, het)),
      nen: dem(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0])),
    }
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1)
    const n = MO_TA.nhin[kieu]
    gl.uniform3f(this.vt.goc, MO_TA.goc[0], MO_TA.goc[1], MO_TA.goc[2])
    gl.uniform1f(this.vt.tiLe, MO_TA.tiLe)
    gl.uniform3f(this.vt.nhin, n.tam[0], n.tam[1], n.rong)
    gl.uniform1i(this.vt.nghieng, kieu === 'side' ? 1 : 0)
    gl.uniform1i(this.vt.anhA, 0); gl.uniform1i(this.vt.anhB, 1)
    gl.clearColor(0, 0, 0, 0)
  }

  /** Tải ảnh của một khẩu hình (gọi trước để lúc nói không phải chờ). */
  tai(hinh: string): Promise<WebGLTexture> {
    let p = this.anh.get(hinh)
    if (!p) {
      p = taiAnh(anhMieng(this.kieu, hinh)).then((img) => {
        const { gl } = this
        const x = gl.createTexture()!
        gl.bindTexture(gl.TEXTURE_2D, x)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v)
        return x
      })
      p.catch(() => this.anh.delete(hinh))
      this.anh.set(hinh, p)
    }
    return p
  }

  /** Vẽ khuôn mặt ở giữa hai khẩu hình, t từ 0 (tu) tới 1 (toi). */
  async ve(tu: string, toi: string, t: number): Promise<void> {
    const [xa, xb] = await Promise.all([this.tai(tu), this.tai(toi)])
    if (this.huyRoi) return
    const { gl, vt, dem } = this
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, xa)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, xb)
    gl.uniform1f(vt.t, t)
    gl.disable(gl.DEPTH_TEST)
    gl.uniform1i(vt.nen, 1)
    gl.bindBuffer(gl.ARRAY_BUFFER, dem.nen)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    if (t <= 0 || t >= 1) return
    gl.enable(gl.DEPTH_TEST)
    gl.uniform1i(vt.nen, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, dem.dinh)
    const cho = (h: string) => MO_TA.khauHinh.indexOf(h) * MO_TA.dinh * 6
    gl.vertexAttribPointer(0, 3, gl.SHORT, false, 6, cho(tu)); gl.vertexAttribPointer(1, 3, gl.SHORT, false, 6, cho(toi))
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dem.tam)
    gl.drawElements(gl.TRIANGLES, MO_TA.tam * 3, gl.UNSIGNED_SHORT, 0)
  }

  /** Bỏ mọi thứ đã nạp (không gọi loseContext: React có thể gắn lại đúng canvas này). */
  huy(): void {
    this.huyRoi = true
    const { gl } = this
    for (const p of this.anh.values()) p.then((x) => gl.deleteTexture(x), () => {})
    for (const b of Object.values(this.dem)) gl.deleteBuffer(b)
    gl.deleteProgram(this.ct)
  }
}

function taiAnh(url: string): Promise<HTMLImageElement> {
  return new Promise((xong, loi) => {
    const i = new Image()
    i.onload = () => xong(i)
    i.onerror = () => loi(new Error(url))
    i.src = url
  })
}
