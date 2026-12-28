var AFRSVision = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to2, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to2, key) && key !== except)
          __defProp(to2, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to2;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // expression-palette-main/phase2/phase2/assets/vendor/tasks-vision/vision_bundle.mjs
  var vision_bundle_exports = {};
  __export(vision_bundle_exports, {
    DrawingUtils: () => Cu,
    FaceDetector: () => Qu,
    FaceLandmarker: () => lc,
    FilesetResolver: () => za,
    GestureRecognizer: () => gc,
    HandLandmarker: () => _c,
    HolisticLandmarker: () => Tc,
    ImageClassifier: () => bc,
    ImageEmbedder: () => kc,
    ImageSegmenter: () => Ic,
    ImageSegmenterResult: () => Sc,
    InteractiveSegmenter: () => Nc,
    MPImage: () => ju,
    MPMask: () => wu,
    ObjectDetector: () => Oc,
    PoseLandmarker: () => Pc,
    TaskRunner: () => Qh,
    VisionTaskRunner: () => Zu
  });
  var t = "undefined" != typeof self ? self : {};
  function e(e2, r2) {
    t: {
      for (var n2 = ["CLOSURE_FLAGS"], i2 = t, s2 = 0; s2 < n2.length; s2++) if (null == (i2 = i2[n2[s2]])) {
        n2 = null;
        break t;
      }
      n2 = i2;
    }
    return null != (e2 = n2 && n2[e2]) ? e2 : r2;
  }
  function r(e2, r2) {
    e2 = e2.split(".");
    for (var n2, i2 = t; e2.length && (n2 = e2.shift()); ) e2.length || void 0 === r2 ? i2 = i2[n2] && i2[n2] !== Object.prototype[n2] ? i2[n2] : i2[n2] = {} : i2[n2] = r2;
  }
  function n() {
    throw Error("Invalid UTF8");
  }
  function i(t2, e2) {
    return e2 = String.fromCharCode.apply(null, e2), null == t2 ? e2 : t2 + e2;
  }
  var s;
  var o;
  var a = void 0;
  var h = "undefined" != typeof TextDecoder;
  var u = "undefined" != typeof TextEncoder;
  function c(t2) {
    if (u) t2 = (o || (o = new TextEncoder())).encode(t2);
    else {
      let r2 = 0, n2 = new Uint8Array(3 * t2.length);
      for (let i2 = 0; i2 < t2.length; i2++) {
        var e2 = t2.charCodeAt(i2);
        if (e2 < 128) n2[r2++] = e2;
        else {
          if (e2 < 2048) n2[r2++] = e2 >> 6 | 192;
          else {
            if (e2 >= 55296 && e2 <= 57343) {
              if (e2 <= 56319 && i2 < t2.length) {
                let s2 = t2.charCodeAt(++i2);
                if (s2 >= 56320 && s2 <= 57343) {
                  e2 = 1024 * (e2 - 55296) + s2 - 56320 + 65536, n2[r2++] = e2 >> 18 | 240, n2[r2++] = e2 >> 12 & 63 | 128, n2[r2++] = e2 >> 6 & 63 | 128, n2[r2++] = 63 & e2 | 128;
                  continue;
                }
                i2--;
              }
              e2 = 65533;
            }
            n2[r2++] = e2 >> 12 | 224, n2[r2++] = e2 >> 6 & 63 | 128;
          }
          n2[r2++] = 63 & e2 | 128;
        }
      }
      t2 = r2 === n2.length ? n2 : n2.subarray(0, r2);
    }
    return t2;
  }
  var l = e(748402147, true);
  var d = e(1904398745, false);
  function f() {
    var e2 = t.navigator;
    return e2 && (e2 = e2.userAgent) ? e2 : "";
  }
  function p(t2) {
    return p[" "](t2), t2;
  }
  p[" "] = function() {
  };
  var m = {};
  var g = null;
  function v(t2) {
    var e2 = t2.length, r2 = 3 * e2 / 4;
    r2 % 3 ? r2 = Math.floor(r2) : -1 != "=.".indexOf(t2[e2 - 1]) && (r2 = -1 != "=.".indexOf(t2[e2 - 2]) ? r2 - 2 : r2 - 1);
    var n2 = new Uint8Array(r2), i2 = 0;
    return (function(t3, e3) {
      function r3(e4) {
        for (; n3 < t3.length; ) {
          let e5 = t3.charAt(n3++), r4 = g[e5];
          if (null != r4) return r4;
          if (!/^[\s\xa0]*$/.test(e5)) throw Error("Unknown base64 encoding at char: " + e5);
        }
        return e4;
      }
      _();
      for (var n3 = 0; ; ) {
        let t4 = r3(-1), n4 = r3(0), i3 = r3(64), s2 = r3(64);
        if (64 === s2 && -1 === t4) break;
        e3(t4 << 2 | n4 >> 4), 64 != i3 && (e3(n4 << 4 & 240 | i3 >> 2), 64 != s2 && e3(i3 << 6 & 192 | s2));
      }
    })(t2, function(t3) {
      n2[i2++] = t3;
    }), i2 !== r2 ? n2.subarray(0, i2) : n2;
  }
  function _() {
    if (!g) {
      g = {};
      var t2 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split(""), e2 = ["+/=", "+/", "-_=", "-_.", "-_"];
      for (let r2 = 0; r2 < 5; r2++) {
        let n2 = t2.concat(e2[r2].split(""));
        m[r2] = n2;
        for (let t3 = 0; t3 < n2.length; t3++) {
          let e3 = n2[t3];
          void 0 === g[e3] && (g[e3] = t3);
        }
      }
    }
  }
  var y = "undefined" != typeof Uint8Array;
  var E = !(-1 != f().indexOf("Trident") || -1 != f().indexOf("MSIE")) && "function" == typeof btoa;
  var w = /[-_.]/g;
  var A = { "-": "+", _: "/", ".": "=" };
  function T(t2) {
    return A[t2] || "";
  }
  function b(t2) {
    if (!E) return v(t2);
    t2 = w.test(t2) ? t2.replace(w, T) : t2, t2 = atob(t2);
    var e2 = new Uint8Array(t2.length);
    for (let r2 = 0; r2 < t2.length; r2++) e2[r2] = t2.charCodeAt(r2);
    return e2;
  }
  function k(t2) {
    return y && null != t2 && t2 instanceof Uint8Array;
  }
  var S = {};
  function L(t2) {
    R(S);
    var e2 = t2.h;
    return null == (e2 = null == e2 || k(e2) ? e2 : "string" == typeof e2 ? b(e2) : null) ? e2 : t2.h = e2;
  }
  var x;
  var F = class {
    i() {
      return new Uint8Array(L(this) || 0);
    }
    constructor(t2, e2) {
      if (R(e2), this.h = t2, null != t2 && 0 === t2.length) throw Error("ByteString should be constructed with non-empty values");
    }
  };
  function I() {
    return x || (x = new F(null, S));
  }
  function R(t2) {
    if (t2 !== S) throw Error("illegal external caller");
  }
  function C(t2, e2) {
    t2.__closure__error__context__984382 || (t2.__closure__error__context__984382 = {}), t2.__closure__error__context__984382.severity = e2;
  }
  var N = void 0;
  function O(t2) {
    return C(t2 = Error(t2), "warning"), t2;
  }
  function D(e2, r2) {
    if (null != e2) {
      var n2 = N ?? (N = {}), i2 = n2[e2] || 0;
      i2 >= r2 || (n2[e2] = i2 + 1, C(e2 = Error(), "incident"), (function(e3) {
        t.setTimeout(() => {
          throw e3;
        }, 0);
      })(e2));
    }
  }
  function $() {
    return "function" == typeof BigInt;
  }
  var M = "function" == typeof Symbol && "symbol" == typeof /* @__PURE__ */ Symbol();
  function P(t2, e2, r2 = false) {
    return "function" == typeof Symbol && "symbol" == typeof /* @__PURE__ */ Symbol() ? r2 && Symbol.for && t2 ? Symbol.for(t2) : null != t2 ? Symbol(t2) : /* @__PURE__ */ Symbol() : e2;
  }
  var B;
  var U = P("jas", void 0, true);
  var j = P(void 0, "0di");
  var G = P(void 0, "1oa");
  var H = P(void 0, /* @__PURE__ */ Symbol());
  var V = P(void 0, "0ub");
  var W = P(void 0, "0ubs");
  var K = P(void 0, "0ubsb");
  var X = P(void 0, "0actk");
  var z = P("m_m", "Ka", true);
  var Y = { Ba: { value: 0, configurable: true, writable: true, enumerable: false } };
  var q = Object.defineProperties;
  var J = M ? U : "Ba";
  var Z = [];
  function Q(t2, e2) {
    M || J in t2 || q(t2, Y), t2[J] |= e2;
  }
  function tt(t2, e2) {
    M || J in t2 || q(t2, Y), t2[J] = e2;
  }
  function et(t2) {
    return Q(t2, 34), t2;
  }
  function rt(t2) {
    return Q(t2, 8192), t2;
  }
  function nt(t2, e2) {
    return 2 & e2 && (t2 |= 2), 1 | t2;
  }
  tt(Z, 7), B = Object.freeze(Z);
  var it = {};
  function st(t2) {
    return null != t2 && t2[z] === it;
  }
  function ot(t2, e2) {
    return void 0 === e2 ? t2.i !== at && !!(2 & t2.B[J]) : !!(2 & e2) && t2.i !== at;
  }
  var at = {};
  function ht(t2, e2) {
    if (null != t2) {
      if ("string" == typeof t2) t2 = t2 ? new F(t2, S) : I();
      else if (!(t2 instanceof F)) if (k(t2)) t2 = t2.length ? new F(new Uint8Array(t2), S) : I();
      else {
        if (!e2) throw Error();
        t2 = void 0;
      }
    }
    return t2;
  }
  var ut = class {
    constructor(t2, e2, r2) {
      this.h = t2, this.i = e2, this.m = r2;
    }
    next() {
      var t2 = this.h.next();
      return t2.done || (t2.value = this.i.call(this.m, t2.value)), t2;
    }
    [Symbol.iterator]() {
      return this;
    }
  };
  function ct(t2, e2, r2) {
    var n2, i2 = 128 & e2 ? 0 : -1, s2 = t2.length;
    (n2 = !!s2) && (n2 = null != (n2 = t2[s2 - 1]) && "object" == typeof n2 && n2.constructor === Object);
    var o2 = s2 + (n2 ? -1 : 0);
    for (e2 = 128 & e2 ? 1 : 0; e2 < o2; e2++) r2(e2 - i2, t2[e2]);
    if (n2) {
      t2 = t2[s2 - 1];
      for (let e3 in t2) !isNaN(e3) && r2(+e3, t2[e3]);
    }
  }
  Object.freeze({});
  var lt = {};
  function dt(t2) {
    return 128 & t2 ? lt : void 0;
  }
  function ft(t2) {
    return t2.Ja = true, t2;
  }
  var pt = ft((t2) => "number" == typeof t2);
  var mt = ft((t2) => "string" == typeof t2);
  var gt = ft((t2) => "boolean" == typeof t2);
  var vt = "function" == typeof t.BigInt && "bigint" == typeof t.BigInt(0);
  function _t(t2) {
    var e2 = t2;
    if (mt(e2)) {
      if (!/^\s*(?:-?[1-9]\d*|0)?\s*$/.test(e2)) throw Error(String(e2));
    } else if (pt(e2) && !Number.isSafeInteger(e2)) throw Error(String(e2));
    return vt ? BigInt(t2) : t2 = gt(t2) ? t2 ? "1" : "0" : mt(t2) ? t2.trim() || "0" : String(t2);
  }
  var yt = ft((t2) => vt ? t2 >= wt && t2 <= Tt : "-" === t2[0] ? bt(t2, Et) : bt(t2, At));
  var Et = Number.MIN_SAFE_INTEGER.toString();
  var wt = vt ? BigInt(Number.MIN_SAFE_INTEGER) : void 0;
  var At = Number.MAX_SAFE_INTEGER.toString();
  var Tt = vt ? BigInt(Number.MAX_SAFE_INTEGER) : void 0;
  function bt(t2, e2) {
    if (t2.length > e2.length) return false;
    if (t2.length < e2.length || t2 === e2) return true;
    for (let r2 = 0; r2 < t2.length; r2++) {
      let n2 = t2[r2], i2 = e2[r2];
      if (n2 > i2) return false;
      if (n2 < i2) return true;
    }
  }
  var kt;
  var St = "function" == typeof Uint8Array.prototype.slice;
  function Lt(t2, e2, r2) {
    var n2 = t2 < 0;
    n2 && (t2 = 0 - t2);
    var i2 = t2 >>> 0;
    return t2 = (t2 - i2) / 4294967296 >>> 0, n2 ? Mt(i2, t2, e2, r2) : e2.call(r2, i2, t2);
  }
  function xt(t2) {
    var e2 = kt || (kt = new DataView(new ArrayBuffer(8)));
    return e2.setFloat32(0, +t2, true), e2.getUint32(0, true);
  }
  function Ft(t2, e2) {
    var r2 = 4294967296 * e2 + (t2 >>> 0);
    return Number.isSafeInteger(r2) ? r2 : Nt(t2, e2);
  }
  function It(t2, e2) {
    return _t($() ? BigInt.asUintN(64, (BigInt(e2 >>> 0) << BigInt(32)) + BigInt(t2 >>> 0)) : Nt(t2, e2));
  }
  function Rt(t2, e2) {
    var r2 = 2147483648 & e2;
    return r2 && (e2 = ~e2 >>> 0, 0 == (t2 = 1 + ~t2 >>> 0) && (e2 = e2 + 1 >>> 0)), "number" == typeof (t2 = Ft(t2, e2)) ? r2 ? -t2 : t2 : r2 ? "-" + t2 : t2;
  }
  function Ct(t2, e2) {
    return $() ? _t(BigInt.asIntN(64, (BigInt.asUintN(32, BigInt(e2)) << BigInt(32)) + BigInt.asUintN(32, BigInt(t2)))) : _t(Dt(t2, e2));
  }
  function Nt(t2, e2) {
    if (t2 >>>= 0, (e2 >>>= 0) <= 2097151) var r2 = "" + (4294967296 * e2 + t2);
    else $() ? r2 = "" + (BigInt(e2) << BigInt(32) | BigInt(t2)) : (t2 = (16777215 & t2) + 6777216 * (r2 = 16777215 & (t2 >>> 24 | e2 << 8)) + 6710656 * (e2 = e2 >> 16 & 65535), r2 += 8147497 * e2, e2 *= 2, t2 >= 1e7 && (r2 += t2 / 1e7 >>> 0, t2 %= 1e7), r2 >= 1e7 && (e2 += r2 / 1e7 >>> 0, r2 %= 1e7), r2 = e2 + Ot(r2) + Ot(t2));
    return r2;
  }
  function Ot(t2) {
    return t2 = String(t2), "0000000".slice(t2.length) + t2;
  }
  function Dt(t2, e2) {
    return 2147483648 & e2 ? $() ? "" + (BigInt(0 | e2) << BigInt(32) | BigInt(t2 >>> 0)) : "-" + Mt(t2, e2, Nt) : Nt(t2, e2);
  }
  function $t(t2, e2, r2) {
    if (t2.length < 16) return Lt(Number(t2), e2, r2);
    if ($()) return t2 = BigInt(t2), e2.call(r2, Number(t2 & BigInt(4294967295)) >>> 0, Number(t2 >> BigInt(32) & BigInt(4294967295)));
    var n2 = +("-" === t2[0]), i2 = 0, s2 = 0, o2 = t2.length;
    for (let e3 = 0 + n2, r3 = (o2 - n2) % 6 + n2; r3 <= o2; e3 = r3, r3 += 6) {
      s2 *= 1e6, (i2 = 1e6 * i2 + Number(t2.slice(e3, r3))) >= 4294967296 && (s2 += Math.trunc(i2 / 4294967296), i2 >>>= 0), s2 >>>= 0;
    }
    return n2 ? Mt(i2, s2, e2, r2) : e2.call(r2, i2, s2);
  }
  function Mt(t2, e2, r2, n2) {
    return e2 = ~e2, t2 ? t2 = 1 + ~t2 : e2 += 1, r2.call(n2, t2 >>> 0, e2 >>> 0);
  }
  function Pt(t2) {
    return Array.prototype.slice.call(t2);
  }
  var Bt = "function" == typeof BigInt ? BigInt.asIntN : void 0;
  var Ut = "function" == typeof BigInt ? BigInt.asUintN : void 0;
  var jt = Number.isSafeInteger;
  var Gt = Number.isFinite;
  var Ht = Math.trunc;
  var Vt = _t(0);
  function Wt(t2) {
    if ("number" != typeof t2) throw Error(`Value of float/double field must be a number, found ${typeof t2}: ${t2}`);
    return t2;
  }
  function Kt(t2) {
    return null == t2 || "number" == typeof t2 ? t2 : "NaN" === t2 || "Infinity" === t2 || "-Infinity" === t2 ? Number(t2) : void 0;
  }
  function Xt(t2) {
    if (null != t2 && "boolean" != typeof t2) {
      var e2 = typeof t2;
      throw Error(`Expected boolean but got ${"object" != e2 ? e2 : t2 ? Array.isArray(t2) ? "array" : e2 : "null"}: ${t2}`);
    }
    return t2;
  }
  var zt = /^-?([1-9][0-9]*|0)(\.[0-9]+)?$/;
  function Yt(t2) {
    switch (typeof t2) {
      case "bigint":
        return true;
      case "number":
        return Gt(t2);
      case "string":
        return zt.test(t2);
      default:
        return false;
    }
  }
  function qt(t2) {
    if (null != t2) {
      if (!Gt(t2)) throw O("enum");
      t2 |= 0;
    }
    return t2;
  }
  function Jt(t2) {
    if (null == t2) return t2;
    if ("string" == typeof t2 && t2) t2 = +t2;
    else if ("number" != typeof t2) return;
    return Gt(t2) ? 0 | t2 : void 0;
  }
  function Zt(t2) {
    if (null == t2) return t2;
    if ("string" == typeof t2 && t2) t2 = +t2;
    else if ("number" != typeof t2) return;
    return Gt(t2) ? t2 >>> 0 : void 0;
  }
  function Qt(t2, e2) {
    if (e2 ?? (e2 = 1024), !Yt(t2)) throw O("int64");
    var r2 = typeof t2;
    switch (e2) {
      case 512:
        switch (r2) {
          case "string":
            return ie(t2);
          case "bigint":
            return String(Bt(64, t2));
          default:
            return ne(t2);
        }
      case 1024:
        switch (r2) {
          case "string":
            return se(t2);
          case "bigint":
            return _t(Bt(64, t2));
          default:
            return _t(jt(t2) ? t2 : ne(t2));
        }
      case 0:
        switch (r2) {
          case "string":
            return ie(t2);
          case "bigint":
            return _t(Bt(64, t2));
          default:
            return re(t2);
        }
      default:
        return (function(t3, e3 = `unexpected value ${t3}!`) {
          throw Error(e3);
        })(e2, "Unknown format requested type for int64");
    }
  }
  function te(t2) {
    if ("-" === t2[0]) return false;
    var e2 = t2.length;
    return e2 < 20 || 20 === e2 && t2 <= "18446744073709551615";
  }
  function ee(t2) {
    var e2 = t2.length;
    return "-" === t2[0] ? e2 < 20 || 20 === e2 && t2 <= "-9223372036854775808" : e2 < 19 || 19 === e2 && t2 <= "9223372036854775807";
  }
  function re(t2) {
    return t2 = Ht(t2), jt(t2) ? t2 : Lt(t2, Rt);
  }
  function ne(t2) {
    return t2 = Ht(t2), jt(t2) ? String(t2) : Lt(t2, Dt);
  }
  function ie(t2) {
    var e2 = Ht(Number(t2));
    return jt(e2) ? String(e2) : (-1 !== (e2 = t2.indexOf(".")) && (t2 = t2.substring(0, e2)), ee(t2) ? t2 : $t(t2, Dt));
  }
  function se(t2) {
    var e2 = Ht(Number(t2));
    return jt(e2) ? _t(e2) : (-1 !== (e2 = t2.indexOf(".")) && (t2 = t2.substring(0, e2)), $() ? _t(Bt(64, BigInt(t2))) : _t(ee(t2) ? t2 : $t(t2, Dt)));
  }
  function oe(t2) {
    var e2 = typeof t2;
    return null == t2 ? t2 : "bigint" === e2 ? _t(Bt(64, t2)) : Yt(t2) ? "string" === e2 ? se(t2) : _t(jt(t2) ? t2 : ne(t2)) : void 0;
  }
  function ae(t2) {
    if (null == t2) return t2;
    var e2 = typeof t2;
    if ("bigint" === e2) return _t(Bt(64, t2));
    if (Yt(t2)) {
      if ("string" === e2) return ie(t2);
      if ("number" === e2) return re(t2);
    }
  }
  function he(t2) {
    if (null == t2) return t2;
    var e2 = typeof t2;
    if ("bigint" === e2) return _t(Ut(64, t2));
    if (Yt(t2)) {
      if ("string" === e2) return e2 = Ht(Number(t2)), jt(e2) && e2 >= 0 ? t2 = String(e2) : (-1 !== (e2 = t2.indexOf(".")) && (t2 = t2.substring(0, e2)), t2 = te(t2) ? t2 : $t(t2, Nt)), t2;
      if ("number" === e2) return (function(t3) {
        return (t3 = Ht(t3)) >= 0 && jt(t3) ? t3 : Lt(t3, Ft);
      })(t2);
    }
  }
  function ue(t2) {
    if (null == t2 || "string" == typeof t2 || t2 instanceof F) return t2;
  }
  function ce(t2) {
    if ("string" != typeof t2) throw Error();
    return t2;
  }
  function le(t2) {
    if (null != t2 && "string" != typeof t2) throw Error();
    return t2;
  }
  function de(t2) {
    return null == t2 || "string" == typeof t2 ? t2 : void 0;
  }
  function fe(t2, e2, r2, n2) {
    return st(t2) ? t2 : Array.isArray(t2) ? ((n2 = (r2 = 0 | t2[J]) | 32 & n2 | 2 & n2) !== r2 && tt(t2, n2), new e2(t2)) : (r2 ? 2 & n2 ? ((t2 = e2[j]) || (et((t2 = new e2()).B), t2 = e2[j] = t2), e2 = t2) : e2 = new e2() : e2 = void 0, e2);
  }
  function pe(t2, e2, r2) {
    return e2 ? Qt(t2, 1024) : oe(t2) ?? (r2 ? Vt : void 0);
  }
  function me(t2) {
    return t2;
  }
  var ge = {};
  var ve = (function() {
    try {
      return p(new class extends Map {
        constructor() {
          super();
        }
      }()), false;
    } catch {
      return true;
    }
  })();
  var _e = class {
    constructor() {
      this.h = /* @__PURE__ */ new Map();
    }
    get(t2) {
      return this.h.get(t2);
    }
    set(t2, e2) {
      return this.h.set(t2, e2), this.size = this.h.size, this;
    }
    delete(t2) {
      return t2 = this.h.delete(t2), this.size = this.h.size, t2;
    }
    clear() {
      this.h.clear(), this.size = this.h.size;
    }
    has(t2) {
      return this.h.has(t2);
    }
    entries() {
      return this.h.entries();
    }
    keys() {
      return this.h.keys();
    }
    values() {
      return this.h.values();
    }
    forEach(t2, e2) {
      return this.h.forEach(t2, e2);
    }
    [Symbol.iterator]() {
      return this.entries();
    }
  };
  var ye = ve ? (Object.setPrototypeOf(_e.prototype, Map.prototype), Object.defineProperties(_e.prototype, { size: { value: 0, configurable: true, enumerable: true, writable: true } }), _e) : class extends Map {
    constructor() {
      super();
    }
  };
  function Ee(t2) {
    return t2;
  }
  function we(t2) {
    if (2 & t2.M) throw Error("Cannot mutate an immutable Map");
  }
  var Ae;
  var Te = class extends ye {
    constructor(t2, e2, r2 = Ee, n2 = Ee) {
      super(), this.M = 0 | t2[J], this.N = e2, this.Y = r2, this.ga = this.N ? be : n2;
      for (let i2 = 0; i2 < t2.length; i2++) {
        let s2 = t2[i2], o2 = r2(s2[0], false, true), a2 = s2[1];
        e2 ? void 0 === a2 && (a2 = null) : a2 = n2(s2[1], false, true, void 0, void 0, this.M), super.set(o2, a2);
      }
    }
    ba(t2) {
      return rt(Array.from(super.entries(), t2));
    }
    clear() {
      we(this), super.clear();
    }
    delete(t2) {
      return we(this), super.delete(this.Y(t2, true, false));
    }
    entries() {
      if (this.N) {
        var t2 = super.keys();
        t2 = new ut(t2, ke, this);
      } else t2 = super.entries();
      return t2;
    }
    values() {
      if (this.N) {
        var t2 = super.keys();
        t2 = new ut(t2, Te.prototype.get, this);
      } else t2 = super.values();
      return t2;
    }
    forEach(t2, e2) {
      this.N ? super.forEach((r2, n2, i2) => {
        t2.call(e2, i2.get(n2), n2, i2);
      }) : super.forEach(t2, e2);
    }
    set(t2, e2) {
      return we(this), null == (t2 = this.Y(t2, true, false)) ? this : null == e2 ? (super.delete(t2), this) : super.set(t2, this.ga(e2, true, true, this.N, false, this.M));
    }
    Ga(t2) {
      var e2 = this.Y(t2[0], false, true);
      t2 = t2[1], t2 = this.N ? void 0 === t2 ? null : t2 : this.ga(t2, false, true, void 0, false, this.M), super.set(e2, t2);
    }
    has(t2) {
      return super.has(this.Y(t2, false, false));
    }
    get(t2) {
      t2 = this.Y(t2, false, false);
      var e2 = super.get(t2);
      if (void 0 !== e2) {
        var r2 = this.N;
        return r2 ? ((r2 = this.ga(e2, false, true, r2, this.ya, this.M)) !== e2 && super.set(t2, r2), r2) : e2;
      }
    }
    [Symbol.iterator]() {
      return this.entries();
    }
  };
  function be(t2, e2, r2, n2, i2, s2) {
    return t2 = fe(t2, n2, r2, s2), i2 && (t2 = Ke(t2)), t2;
  }
  function ke(t2) {
    return [t2, this.get(t2)];
  }
  function Se() {
    return Ae || (Ae = new Te(et([]), void 0, void 0, void 0, ge));
  }
  function Le(t2) {
    return H ? t2[H] : void 0;
  }
  function xe(t2, e2) {
    for (let r2 in t2) !isNaN(r2) && e2(t2, +r2, t2[r2]);
  }
  Te.prototype.toJSON = void 0;
  var Fe;
  var Ie;
  var Re;
  var Ce = class {
  };
  function Ne(t2, e2) {
    e2 < 100 || D(W, 1);
  }
  function Oe(t2, e2, r2, n2) {
    var i2 = void 0 !== n2;
    n2 = !!n2;
    var s2, o2 = H;
    !i2 && M && o2 && (s2 = t2[o2]) && xe(s2, Ne), o2 = [];
    var a2 = t2.length;
    s2 = 4294967295;
    var h2 = false, u2 = !!(64 & e2), c2 = u2 ? 128 & e2 ? 0 : -1 : void 0;
    if (!(1 & e2)) {
      var l2 = a2 && t2[a2 - 1];
      null != l2 && "object" == typeof l2 && l2.constructor === Object ? s2 = --a2 : l2 = void 0, !u2 || 128 & e2 || i2 || (h2 = true, s2 = (Fe ?? me)(s2 - c2, c2, t2, l2, void 0) + c2);
    }
    e2 = void 0;
    for (var d2 = 0; d2 < a2; d2++) {
      let i3 = t2[d2];
      if (null != i3 && null != (i3 = r2(i3, n2))) if (u2 && d2 >= s2) {
        let t3 = d2 - c2;
        (e2 ?? (e2 = {}))[t3] = i3;
      } else o2[d2] = i3;
    }
    if (l2) for (let t3 in l2) {
      if (null == (a2 = l2[t3]) || null == (a2 = r2(a2, n2))) continue;
      let i3;
      d2 = +t3, u2 && !Number.isNaN(d2) && (i3 = d2 + c2) < s2 ? o2[i3] = a2 : (e2 ?? (e2 = {}))[t3] = a2;
    }
    return e2 && (h2 ? o2.push(e2) : o2[s2] = e2), i2 && (r2 = H) && (t2 = Le(t2)) && t2 instanceof Ce && (o2[r2] = (function(t3) {
      var e3 = new Ce();
      return xe(t3, (t4, r3, n3) => {
        e3[r3] = Pt(n3);
      }), e3.h = t3.h, e3;
    })(t2)), o2;
  }
  function De(t2) {
    return t2[0] = $e(t2[0]), t2[1] = $e(t2[1]), t2;
  }
  function $e(t2) {
    switch (typeof t2) {
      case "number":
        return Number.isFinite(t2) ? t2 : "" + t2;
      case "bigint":
        return yt(t2) ? Number(t2) : "" + t2;
      case "boolean":
        return t2 ? 1 : 0;
      case "object":
        if (Array.isArray(t2)) {
          var e2 = 0 | t2[J];
          return 0 === t2.length && 1 & e2 ? void 0 : Oe(t2, e2, $e);
        }
        if (st(t2)) return Me(t2);
        if (t2 instanceof F) {
          if (null == (e2 = t2.h)) t2 = "";
          else if ("string" == typeof e2) t2 = e2;
          else {
            if (E) {
              for (var r2 = "", n2 = 0, i2 = e2.length - 10240; n2 < i2; ) r2 += String.fromCharCode.apply(null, e2.subarray(n2, n2 += 10240));
              r2 += String.fromCharCode.apply(null, n2 ? e2.subarray(n2) : e2), e2 = btoa(r2);
            } else {
              void 0 === r2 && (r2 = 0), _(), r2 = m[r2], n2 = Array(Math.floor(e2.length / 3)), i2 = r2[64] || "";
              let t3 = 0, u2 = 0;
              for (; t3 < e2.length - 2; t3 += 3) {
                var s2 = e2[t3], o2 = e2[t3 + 1], a2 = e2[t3 + 2], h2 = r2[s2 >> 2];
                s2 = r2[(3 & s2) << 4 | o2 >> 4], o2 = r2[(15 & o2) << 2 | a2 >> 6], a2 = r2[63 & a2], n2[u2++] = h2 + s2 + o2 + a2;
              }
              switch (h2 = 0, a2 = i2, e2.length - t3) {
                case 2:
                  a2 = r2[(15 & (h2 = e2[t3 + 1])) << 2] || i2;
                case 1:
                  e2 = e2[t3], n2[u2] = r2[e2 >> 2] + r2[(3 & e2) << 4 | h2 >> 4] + a2 + i2;
              }
              e2 = n2.join("");
            }
            t2 = t2.h = e2;
          }
          return t2;
        }
        return t2 instanceof Te ? t2 = 0 !== t2.size ? t2.ba(De) : void 0 : void 0;
    }
    return t2;
  }
  function Me(t2) {
    return Oe(t2 = t2.B, 0 | t2[J], $e);
  }
  function Pe(t2, e2) {
    return Be(t2, e2[0], e2[1]);
  }
  function Be(t2, e2, r2, n2 = 0) {
    if (null == t2) {
      var i2 = 32;
      r2 ? (t2 = [r2], i2 |= 128) : t2 = [], e2 && (i2 = -16760833 & i2 | (1023 & e2) << 14);
    } else {
      if (!Array.isArray(t2)) throw Error("narr");
      if (i2 = 0 | t2[J], l && 1 & i2) throw Error("rfarr");
      if (2048 & i2 && !(2 & i2) && (function() {
        if (l) throw Error("carr");
        D(X, 5);
      })(), 256 & i2) throw Error("farr");
      if (64 & i2) return (i2 | n2) !== i2 && tt(t2, i2 | n2), t2;
      if (r2 && (i2 |= 128, r2 !== t2[0])) throw Error("mid");
      t: {
        i2 |= 64;
        var s2 = (r2 = t2).length;
        if (s2) {
          var o2 = s2 - 1;
          let t3 = r2[o2];
          if (null != t3 && "object" == typeof t3 && t3.constructor === Object) {
            if ((o2 -= e2 = 128 & i2 ? 0 : -1) >= 1024) throw Error("pvtlmt");
            for (var a2 in t3) (s2 = +a2) < o2 && (r2[s2 + e2] = t3[a2], delete t3[a2]);
            i2 = -16760833 & i2 | (1023 & o2) << 14;
            break t;
          }
        }
        if (e2) {
          if ((a2 = Math.max(e2, s2 - (128 & i2 ? 0 : -1))) > 1024) throw Error("spvt");
          i2 = -16760833 & i2 | (1023 & a2) << 14;
        }
      }
    }
    return tt(t2, 64 | i2 | n2), t2;
  }
  function Ue(t2, e2) {
    if ("object" != typeof t2) return t2;
    if (Array.isArray(t2)) {
      var r2 = 0 | t2[J];
      return 0 === t2.length && 1 & r2 ? void 0 : je(t2, r2, e2);
    }
    if (st(t2)) return He(t2);
    if (t2 instanceof Te) {
      if (2 & (e2 = t2.M)) return t2;
      if (!t2.size) return;
      if (r2 = et(t2.ba()), t2.N) for (t2 = 0; t2 < r2.length; t2++) {
        let n2 = r2[t2], i2 = n2[1];
        i2 = null == i2 || "object" != typeof i2 ? void 0 : st(i2) ? He(i2) : Array.isArray(i2) ? je(i2, 0 | i2[J], !!(32 & e2)) : void 0, n2[1] = i2;
      }
      return r2;
    }
    return t2 instanceof F ? t2 : void 0;
  }
  function je(t2, e2, r2) {
    return 2 & e2 || (!r2 || 4096 & e2 || 16 & e2 ? t2 = We(t2, e2, false, r2 && !(16 & e2)) : (Q(t2, 34), 4 & e2 && Object.freeze(t2))), t2;
  }
  function Ge(t2, e2, r2) {
    return t2 = new t2.constructor(e2), r2 && (t2.i = at), t2.u = at, t2;
  }
  function He(t2) {
    var e2 = t2.B, r2 = 0 | e2[J];
    return ot(t2, r2) ? t2 : qe(t2, e2, r2) ? Ge(t2, e2) : We(e2, r2);
  }
  function Ve(t2) {
    var e2 = t2.B, r2 = 0 | e2[J];
    return qe(t2, e2, r2) ? Ge(t2, e2, true) : new t2.constructor(We(e2, r2, false));
  }
  function We(t2, e2, r2, n2) {
    return n2 ?? (n2 = !!(34 & e2)), t2 = Oe(t2, e2, Ue, n2), n2 = 32, r2 && (n2 |= 2), tt(t2, e2 = 16769217 & e2 | n2), t2;
  }
  function Ke(t2) {
    var e2 = t2.B, r2 = 0 | e2[J];
    return ot(t2, r2) ? qe(t2, e2, r2) ? Ge(t2, e2, true) : new t2.constructor(We(e2, r2, false)) : t2;
  }
  function Xe(t2) {
    if (t2.i !== at) return false;
    var e2 = t2.B;
    return Q(e2 = We(e2, 0 | e2[J]), 2048), t2.B = e2, t2.i = void 0, t2.u = void 0, true;
  }
  function ze(t2) {
    if (!Xe(t2) && ot(t2, 0 | t2.B[J])) throw Error();
  }
  function Ye(t2, e2) {
    void 0 === e2 && (e2 = 0 | t2[J]), 32 & e2 && !(4096 & e2) && tt(t2, 4096 | e2);
  }
  function qe(t2, e2, r2) {
    return !!(2 & r2) || !(!(32 & r2) || 4096 & r2) && (tt(e2, 2 | r2), t2.i = at, true);
  }
  var Je = _t(0);
  var Ze = {};
  function Qe(t2, e2, r2, n2) {
    if (null !== (e2 = tr(t2.B, e2, void 0, n2)) || r2 && t2.u !== at) return e2;
  }
  function tr(t2, e2, r2, n2) {
    if (-1 === e2) return null;
    var i2 = e2 + (r2 ? 0 : -1), s2 = t2.length - 1;
    if (!(s2 < 1 + (r2 ? 0 : -1))) {
      if (i2 >= s2) {
        var o2 = t2[s2];
        if (null != o2 && "object" == typeof o2 && o2.constructor === Object) {
          r2 = o2[e2];
          var a2 = true;
        } else {
          if (i2 !== s2) return;
          r2 = o2;
        }
      } else r2 = t2[i2];
      if (n2 && null != r2) {
        if (null == (n2 = n2(r2))) return n2;
        if (!Object.is(n2, r2)) return a2 ? o2[e2] = n2 : t2[i2] = n2, n2;
      }
      return r2;
    }
  }
  function er(t2, e2, r2, n2) {
    ze(t2);
    var i2 = t2.B;
    return rr(i2, 0 | i2[J], e2, r2, n2), t2;
  }
  function rr(t2, e2, r2, n2, i2) {
    var s2 = r2 + (i2 ? 0 : -1), o2 = t2.length - 1;
    if (o2 >= 1 + (i2 ? 0 : -1) && s2 >= o2) {
      let i3 = t2[o2];
      if (null != i3 && "object" == typeof i3 && i3.constructor === Object) return i3[r2] = n2, e2;
    }
    return s2 <= o2 ? (t2[s2] = n2, e2) : (void 0 !== n2 && (r2 >= (o2 = (e2 ?? (e2 = 0 | t2[J])) >> 14 & 1023 || 536870912) ? null != n2 && (t2[o2 + (i2 ? 0 : -1)] = { [r2]: n2 }) : t2[s2] = n2), e2);
  }
  function nr(t2, e2) {
    return st(t2 = tr(t2.B, e2)) || Array.isArray(t2);
  }
  function ir(t2, e2, r2) {
    return nr(t2, e2 = fr(t2, r2) === e2 ? e2 : -1);
  }
  function sr(t2, e2, r2, n2, i2) {
    var s2 = t2.B, o2 = 0 | s2[J];
    n2 = n2 && 4 !== n2 ? 1 !== n2 && (t2 ? ot(t2, o2) : 2 & o2) ? 1 : n2 : 4, i2 = !!i2 || 3 === n2, 2 === n2 && Xe(t2) && (o2 = 0 | (s2 = t2.B)[J]);
    var a2 = (t2 = ar(s2, e2)) === B ? 7 : 0 | t2[J], h2 = nt(a2, o2), u2 = !(4 & h2);
    if (u2) {
      let e3 = 0, n3 = 0;
      for (; e3 < t2.length; e3++) {
        let i3 = r2(t2[e3]);
        null != i3 && (t2[n3++] = i3);
      }
      n3 < e3 && (t2.length = n3), r2 = -513 & h2 | 4, h2 = r2 &= -1025, h2 &= -4097;
    }
    return h2 !== a2 && (tt(t2, h2), 2 & h2 && Object.freeze(t2)), or(t2, h2, s2, o2, e2, n2, u2, i2);
  }
  function or(t2, e2, r2, n2, i2, s2, o2, a2) {
    var h2 = e2, u2 = hr(e2);
    return u2 && 2 === s2 && (t2 = Pt(t2), h2 = 0, e2 = Sr(e2, n2), n2 = rr(r2, n2, i2, t2), u2 = false), u2 || (1 === s2 || 4 === s2 && (2 & e2 || !(16 & e2) && 32 & n2) ? ((e2 |= !t2.length || o2 && !(4096 & e2) || 32 & n2 && !(4096 & e2 || 16 & e2) ? 2 : 256) !== h2 && tt(t2, e2), Object.freeze(t2)) : (a2 || (e2 |= 16), e2 !== h2 && tt(t2, e2))), 2 & e2 || !(4096 & e2 || 16 & e2) || Ye(r2, n2), t2;
  }
  function ar(t2, e2, r2) {
    return t2 = tr(t2, e2, r2), Array.isArray(t2) ? t2 : B;
  }
  function hr(t2) {
    return !!(2 & t2) && !!(4 & t2) || !!(256 & t2);
  }
  function ur(t2) {
    return ht(t2, true);
  }
  function cr(t2) {
    t2 = Pt(t2);
    for (let e2 = 0; e2 < t2.length; e2++) {
      let r2 = t2[e2] = Pt(t2[e2]);
      Array.isArray(r2[1]) && (r2[1] = et(r2[1]));
    }
    return rt(t2);
  }
  function lr(t2, e2, r2, n2) {
    ze(t2), rr(t2 = t2.B, 0 | t2[J], e2, ("0" === n2 ? 0 === Number(r2) : r2 === n2) ? void 0 : r2);
  }
  function dr(t2, e2, r2) {
    if (2 & e2) throw Error();
    var n2 = dt(e2), i2 = ar(t2, r2, n2), s2 = i2 === B ? 7 : 0 | i2[J], o2 = nt(s2, e2);
    return (2 & o2 || hr(o2) || 16 & o2) && (o2 === s2 || hr(o2) || tt(i2, o2), i2 = Pt(i2), s2 = 0, o2 = Sr(o2, e2), rr(t2, e2, r2, i2, n2)), (o2 &= -13) !== s2 && tt(i2, o2), i2;
  }
  function fr(t2, e2) {
    return gr(pr(t2 = t2.B), t2, void 0, e2);
  }
  function pr(t2) {
    if (M) return t2[G] ?? (t2[G] = /* @__PURE__ */ new Map());
    if (G in t2) return t2[G];
    var e2 = /* @__PURE__ */ new Map();
    return Object.defineProperty(t2, G, { value: e2 }), e2;
  }
  function mr(t2, e2, r2, n2, i2) {
    var s2 = pr(t2), o2 = gr(s2, t2, e2, r2, i2);
    return o2 !== n2 && (o2 && (e2 = rr(t2, e2, o2, void 0, i2)), s2.set(r2, n2)), e2;
  }
  function gr(t2, e2, r2, n2, i2) {
    var s2 = t2.get(n2);
    if (null != s2) return s2;
    s2 = 0;
    for (let t3 = 0; t3 < n2.length; t3++) {
      let o2 = n2[t3];
      null != tr(e2, o2, i2) && (0 !== s2 && (r2 = rr(e2, r2, s2, void 0, i2)), s2 = o2);
    }
    return t2.set(n2, s2), s2;
  }
  function vr(t2, e2, r2) {
    var n2 = 0 | t2[J], i2 = dt(n2), s2 = tr(t2, r2, i2);
    if (st(s2)) {
      if (!ot(s2)) return Xe(s2), s2.B;
      var o2 = s2.B;
    } else Array.isArray(s2) && (o2 = s2, 2 & n2 && et(o2));
    if (o2) {
      let t3 = 0 | o2[J];
      2 & t3 && (o2 = We(o2, t3));
    }
    return (o2 = Pe(o2, e2)) !== s2 && rr(t2, n2, r2, o2, i2), o2;
  }
  function _r(t2, e2, r2, n2, i2) {
    var s2 = false;
    if (n2 = (function(t3, e3, r3, n3) {
      return tr(t3, e3, r3, n3);
    })(t2, n2, i2, (t3) => {
      var n3 = fe(t3, r2, false, e2);
      return s2 = n3 !== t3 && null != n3, n3;
    }), null != n2) return s2 && !ot(n2) && Ye(t2, e2), n2;
  }
  function yr(t2, e2, r2, n2) {
    var i2 = t2.B, s2 = 0 | i2[J];
    if (null == (e2 = _r(i2, s2, e2, r2, n2))) return e2;
    if (!ot(t2, s2 = 0 | i2[J])) {
      let o2 = Ke(e2);
      o2 !== e2 && (Xe(t2) && (s2 = 0 | (i2 = t2.B)[J]), Ye(i2, s2 = rr(i2, s2, r2, e2 = o2, n2)));
    }
    return e2;
  }
  function Er(t2, e2, r2, n2, i2, s2, o2, a2) {
    s2 = s2 && 4 !== s2 ? 1 !== s2 && (t2 ? ot(t2, r2) : 2 & r2) ? 1 : s2 : 4, o2 = !!o2 || 3 === s2;
    var h2 = !!a2 && !(t2 ? ot(t2, r2) : 2 & r2);
    (2 === s2 || h2) && t2 && Xe(t2) && (r2 = 0 | (e2 = t2.B)[J]);
    var u2 = (t2 = ar(e2, i2)) === B ? 7 : 0 | t2[J], c2 = nt(u2, r2);
    if (a2 = !(4 & c2)) {
      var l2 = t2, d2 = r2;
      let e3 = !!(2 & c2);
      e3 && (d2 |= 2);
      let i3 = !e3, s3 = true, o3 = 0, a3 = 0;
      for (; o3 < l2.length; o3++) {
        let t3 = fe(l2[o3], n2, false, d2);
        if (t3 instanceof n2) {
          if (!e3) {
            let e4 = ot(t3);
            i3 && (i3 = !e4), s3 && (s3 = e4);
          }
          l2[a3++] = t3;
        }
      }
      a3 < o3 && (l2.length = a3), c2 |= 4, c2 = s3 ? -4097 & c2 : 4096 | c2, c2 = i3 ? 8 | c2 : -9 & c2;
    }
    if (c2 !== u2 && (tt(t2, c2), 2 & c2 && Object.freeze(t2)), h2 && !(8 & c2 || !t2.length && (1 === s2 || 4 === s2 && (2 & c2 || !(16 & c2) && 32 & r2)))) {
      for (hr(c2) && (t2 = Pt(t2), c2 = Sr(c2, r2), r2 = rr(e2, r2, i2, t2)), n2 = t2, h2 = c2, u2 = 0; u2 < n2.length; u2++) (l2 = n2[u2]) !== (c2 = Ke(l2)) && (n2[u2] = c2);
      h2 |= 8, tt(t2, c2 = h2 = n2.length ? 4096 | h2 : -4097 & h2);
    }
    return or(t2, c2, e2, r2, i2, s2, a2, o2);
  }
  function wr(t2, e2, r2) {
    var n2 = t2.B;
    return Er(t2, n2, 0 | n2[J], e2, r2, void 0, false, true);
  }
  function Ar(t2) {
    return null == t2 && (t2 = void 0), t2;
  }
  function Tr(t2, e2, r2, n2, i2) {
    return er(t2, r2, n2 = Ar(n2), i2), n2 && !ot(n2) && Ye(t2.B), t2;
  }
  function br(t2, e2, r2, n2) {
    t: {
      var i2 = n2 = Ar(n2);
      ze(t2);
      let s2 = t2.B, o2 = 0 | s2[J];
      if (null == i2) {
        let t3 = pr(s2);
        if (gr(t3, s2, o2, r2) !== e2) break t;
        t3.set(r2, 0);
      } else o2 = mr(s2, o2, r2, e2);
      rr(s2, o2, e2, i2);
    }
    return n2 && !ot(n2) && Ye(t2.B), t2;
  }
  function kr(t2, e2, r2) {
    ze(t2);
    var n2 = t2.B, i2 = 0 | n2[J];
    if (null == r2) rr(n2, i2, e2);
    else {
      var s2 = r2 === B ? 7 : 0 | r2[J], o2 = s2, a2 = hr(s2), h2 = a2 || Object.isFrozen(r2), u2 = true, c2 = true;
      for (let t3 = 0; t3 < r2.length; t3++) {
        var l2 = r2[t3];
        a2 || (l2 = ot(l2), u2 && (u2 = !l2), c2 && (c2 = l2));
      }
      a2 || (s2 = u2 ? 13 : 5, s2 = c2 ? -4097 & s2 : 4096 | s2), h2 && s2 === o2 || (r2 = Pt(r2), o2 = 0, s2 = Sr(s2, i2)), s2 !== o2 && tt(r2, s2), i2 = rr(n2, i2, e2, r2), 2 & s2 || !(4096 & s2 || 16 & s2) || Ye(n2, i2);
    }
    return t2;
  }
  function Sr(t2, e2) {
    return -273 & (2 & e2 ? 2 | t2 : -3 & t2);
  }
  function Lr(t2, e2, r2, n2) {
    ze(t2);
    var i2 = t2.B;
    t2 = Er(t2, i2, 0 | i2[J], r2, e2, 2, true), n2 = null != n2 ? n2 : new r2(), t2.push(n2), e2 = r2 = t2 === B ? 7 : 0 | t2[J], (n2 = ot(n2)) ? (r2 &= -9, 1 === t2.length && (r2 &= -4097)) : r2 |= 4096, r2 !== e2 && tt(t2, r2), n2 || Ye(i2);
  }
  function xr(t2, e2, r2) {
    return Jt(Qe(t2, e2, r2));
  }
  function Fr(t2, e2) {
    return Qe(t2, e2, void 0, Kt) ?? 0;
  }
  function Ir(t2, e2, r2, n2) {
    return yr(t2, e2, r2 = fr(t2, n2) === r2 ? r2 : -1, void 0);
  }
  function Rr(t2, e2, r2) {
    if (null != r2) {
      if ("number" != typeof r2) throw O("int32");
      if (!Gt(r2)) throw O("int32");
      r2 |= 0;
    }
    er(t2, e2, r2);
  }
  function Cr(t2, e2, r2) {
    return er(t2, e2, null == r2 ? r2 : Qt(r2));
  }
  function Nr(t2, e2, r2) {
    return er(t2, e2, null == r2 ? r2 : (function(t3) {
      if (!Yt(t3)) throw O("uint64");
      switch (typeof t3) {
        case "string":
          var e3 = Ht(Number(t3));
          return jt(e3) && e3 >= 0 ? t3 = _t(e3) : (-1 !== (e3 = t3.indexOf(".")) && (t3 = t3.substring(0, e3)), t3 = $() ? _t(Ut(64, BigInt(t3))) : _t(te(t3) ? t3 : $t(t3, Nt))), t3;
        case "bigint":
          return _t(Ut(64, t3));
        default:
          return t3 >= 0 && jt(t3) || (t3 = (t3 = Ht(t3)) >= 0 && jt(t3) ? String(t3) : Lt(t3, Nt)), _t(t3);
      }
    })(r2));
  }
  function Or(t2, e2, r2) {
    er(t2, e2, null == r2 ? r2 : Wt(r2));
  }
  function Dr(t2, e2, r2) {
    lr(t2, e2, le(r2), "");
  }
  function $r(t2, e2, r2) {
    {
      ze(t2);
      let o2 = t2.B, a2 = 0 | o2[J];
      if (null == r2) rr(o2, a2, e2);
      else {
        var n2 = t2 = r2 === B ? 7 : 0 | r2[J], i2 = hr(t2), s2 = i2 || Object.isFrozen(r2);
        for (i2 || (t2 = 0), s2 || (r2 = Pt(r2), n2 = 0, t2 = Sr(t2, a2), s2 = false), t2 |= 5, t2 |= (4 & t2 ? 512 & t2 ? 512 : 1024 & t2 ? 1024 : 0 : void 0) ?? 1024, i2 = 0; i2 < r2.length; i2++) {
          let e3 = r2[i2], o3 = ce(e3);
          Object.is(e3, o3) || (s2 && (r2 = Pt(r2), n2 = 0, t2 = Sr(t2, a2), s2 = false), r2[i2] = o3);
        }
        t2 !== n2 && (s2 && (r2 = Pt(r2), t2 = Sr(t2, a2)), tt(r2, t2)), rr(o2, a2, e2, r2);
      }
    }
  }
  function Mr(t2, e2, r2) {
    ze(t2), sr(t2, e2, de, 2, true).push(ce(r2));
  }
  var Pr = class {
    constructor(t2, e2, r2) {
      if (this.buffer = t2, r2 && !e2) throw Error();
      this.h = e2;
    }
  };
  function Br(t2, e2) {
    if ("string" == typeof t2) return new Pr(b(t2), e2);
    if (Array.isArray(t2)) return new Pr(new Uint8Array(t2), e2);
    if (t2.constructor === Uint8Array) return new Pr(t2, false);
    if (t2.constructor === ArrayBuffer) return t2 = new Uint8Array(t2), new Pr(t2, false);
    if (t2.constructor === F) return e2 = L(t2) || new Uint8Array(0), new Pr(e2, true, t2);
    if (t2 instanceof Uint8Array) return t2 = t2.constructor === Uint8Array ? t2 : new Uint8Array(t2.buffer, t2.byteOffset, t2.byteLength), new Pr(t2, false);
    throw Error();
  }
  function Ur(t2, e2) {
    var r2 = 0, n2 = 0, i2 = 0, s2 = t2.i, o2 = t2.h;
    do {
      var a2 = s2[o2++];
      r2 |= (127 & a2) << i2, i2 += 7;
    } while (i2 < 32 && 128 & a2);
    if (i2 > 32) for (n2 |= (127 & a2) >> 4, i2 = 3; i2 < 32 && 128 & a2; i2 += 7) n2 |= (127 & (a2 = s2[o2++])) << i2;
    if (Yr(t2, o2), !(128 & a2)) return e2(r2 >>> 0, n2 >>> 0);
    throw Error();
  }
  function jr(t2) {
    for (var e2 = 0, r2 = t2.h, n2 = r2 + 10, i2 = t2.i; r2 < n2; ) {
      let n3 = i2[r2++];
      if (e2 |= n3, !(128 & n3)) return Yr(t2, r2), !!(127 & e2);
    }
    throw Error();
  }
  function Gr(t2) {
    return Hr(t2, false);
  }
  function Hr(t2, e2) {
    var r2 = t2.i, n2 = t2.h, i2 = r2[n2++], s2 = 127 & i2;
    if (128 & i2 && (s2 |= (127 & (i2 = r2[n2++])) << 7, 128 & i2 && (s2 |= (127 & (i2 = r2[n2++])) << 14, 128 & i2 && (s2 |= (127 & (i2 = r2[n2++])) << 21, 128 & i2)))) {
      if (s2 |= (i2 = r2[n2++]) << 28, e2) {
        if (240 & i2) throw Error();
      } else if (128 & i2 && 128 & r2[n2++] && 128 & r2[n2++] && 128 & r2[n2++] && 128 & r2[n2++] && 128 & r2[n2++]) throw Error();
    }
    return Yr(t2, n2), s2;
  }
  function Vr(t2) {
    return Gr(t2) >>> 0;
  }
  function Wr(t2) {
    return Ur(t2, Ct);
  }
  function Kr(t2) {
    var e2 = t2.i, r2 = t2.h, n2 = e2[r2 + 0], i2 = e2[r2 + 1], s2 = e2[r2 + 2];
    return e2 = e2[r2 + 3], Yr(t2, t2.h + 4), (n2 | i2 << 8 | s2 << 16 | e2 << 24) >>> 0;
  }
  function Xr(t2) {
    var e2 = Kr(t2);
    t2 = 2 * (e2 >> 31) + 1;
    var r2 = e2 >>> 23 & 255;
    return e2 &= 8388607, 255 == r2 ? e2 ? NaN : t2 * (1 / 0) : 0 == r2 ? 1401298464324817e-60 * t2 * e2 : t2 * Math.pow(2, r2 - 150) * (e2 + 8388608);
  }
  function zr(t2) {
    return Gr(t2);
  }
  function Yr(t2, e2) {
    if (t2.h = e2, e2 > t2.m) throw Error();
  }
  function qr(t2, e2) {
    if (e2 < 0) throw Error();
    var r2 = t2.h;
    if ((e2 = r2 + e2) > t2.m) throw Error();
    return t2.h = e2, r2;
  }
  function Jr(t2, e2) {
    if (0 == e2) return I();
    var r2 = qr(t2, e2);
    return t2.ca && t2.v ? r2 = t2.i.subarray(r2, r2 + e2) : (t2 = t2.i, r2 = r2 === (e2 = r2 + e2) ? new Uint8Array(0) : St ? t2.slice(r2, e2) : new Uint8Array(t2.subarray(r2, e2))), 0 == r2.length ? I() : new F(r2, S);
  }
  var Zr = class {
    constructor(t2, e2, r2, n2) {
      this.i = null, this.v = false, this.h = this.m = this.u = 0, this.init(t2, e2, r2, n2);
    }
    init(t2, e2, r2, { ca: n2 = false, fa: i2 = false } = {}) {
      this.ca = n2, this.fa = i2, t2 && (t2 = Br(t2, this.fa), this.i = t2.buffer, this.v = t2.h, this.u = e2 || 0, this.m = void 0 !== r2 ? this.u + r2 : this.i.length, this.h = this.u);
    }
    clear() {
      this.i = null, this.v = false, this.h = this.m = this.u = 0, this.ca = false;
    }
  };
  var Qr = [];
  var tn = 0;
  function en(t2, e2, r2, n2) {
    if (dn.length) {
      let i2 = dn.pop();
      return i2.C(n2), i2.h.init(t2, e2, r2, n2), i2;
    }
    return new ln(t2, e2, r2, n2);
  }
  function rn(t2) {
    t2.h.clear(), t2.m = -1, t2.i = -1, dn.length < 100 && dn.push(t2);
  }
  function nn(t2) {
    var e2 = t2.h;
    if (e2.h == e2.m) return false;
    t2.u = t2.h.h;
    var r2 = d ? Hr(t2.h, true) >>> 0 : Vr(t2.h);
    if (e2 = r2 >>> 3, !((r2 &= 7) >= 0 && r2 <= 5)) throw Error();
    if (e2 < 1) throw Error();
    return t2.m = e2, t2.i = r2, true;
  }
  function sn(t2) {
    try {
      switch (t2.i) {
        case 0:
          0 != t2.i ? sn(t2) : jr(t2.h);
          break;
        case 1:
          var e2 = t2.h;
          Yr(e2, e2.h + 8);
          break;
        case 2:
          if (2 != t2.i) sn(t2);
          else {
            var r2 = Vr(t2.h), n2 = t2.h;
            Yr(n2, n2.h + r2);
          }
          break;
        case 5:
          var i2 = t2.h;
          Yr(i2, i2.h + 4);
          break;
        case 3:
          on();
          let s2 = t2.m;
          try {
            for (; ; ) {
              if (!nn(t2)) throw Error();
              if (4 == t2.i) {
                if (t2.m != s2) throw Error();
                break;
              }
              sn(t2);
            }
          } catch (t3) {
            if (t3 instanceof RangeError) throw new SyntaxError();
            throw t3;
          } finally {
            tn > 0 && tn--;
          }
          break;
        default:
          throw Error();
      }
    } catch (t3) {
      if (t3 instanceof RangeError) throw new SyntaxError();
      throw t3;
    }
  }
  function on() {
    if (tn >= 100) throw new SyntaxError();
    tn++;
  }
  function an(t2, e2, r2) {
    var n2 = t2.h.m, i2 = Vr(t2.h), s2 = (i2 = t2.h.h + i2) - n2;
    if (s2 <= 0 && (t2.h.m = i2, r2(e2, t2, void 0, void 0, void 0), s2 = i2 - t2.h.h), s2) throw Error();
    return t2.h.h = i2, t2.h.m = n2, e2;
  }
  function hn(t2) {
    var e2 = Vr(t2.h), r2 = qr(t2 = t2.h, e2);
    if (t2 = t2.i, h) {
      var o2, u2 = t2;
      (o2 = s) || (o2 = s = new TextDecoder("utf-8", { fatal: true })), e2 = r2 + e2, u2 = 0 === r2 && e2 === u2.length ? u2 : u2.subarray(r2, e2);
      try {
        var c2 = o2.decode(u2);
      } catch (t3) {
        if (void 0 === a) {
          try {
            o2.decode(new Uint8Array([128]));
          } catch (t4) {
          }
          try {
            o2.decode(new Uint8Array([97])), a = true;
          } catch (t4) {
            a = false;
          }
        }
        throw !a && (s = void 0), t3;
      }
    } else {
      e2 = (c2 = r2) + e2, r2 = [];
      let s2, a2 = null;
      for (; c2 < e2; ) {
        var l2 = t2[c2++];
        l2 < 128 ? r2.push(l2) : l2 < 224 ? c2 >= e2 ? n() : (s2 = t2[c2++], l2 < 194 || 128 != (192 & s2) ? (c2--, n()) : r2.push((31 & l2) << 6 | 63 & s2)) : l2 < 240 ? c2 >= e2 - 1 ? n() : (s2 = t2[c2++], 128 != (192 & s2) || 224 === l2 && s2 < 160 || 237 === l2 && s2 >= 160 || 128 != (192 & (o2 = t2[c2++])) ? (c2--, n()) : r2.push((15 & l2) << 12 | (63 & s2) << 6 | 63 & o2)) : l2 <= 244 ? c2 >= e2 - 2 ? n() : (s2 = t2[c2++], 128 != (192 & s2) || s2 - 144 + (l2 << 28) >> 30 || 128 != (192 & (o2 = t2[c2++])) || 128 != (192 & (u2 = t2[c2++])) ? (c2--, n()) : (l2 = (7 & l2) << 18 | (63 & s2) << 12 | (63 & o2) << 6 | 63 & u2, l2 -= 65536, r2.push(55296 + (l2 >> 10 & 1023), 56320 + (1023 & l2)))) : n(), r2.length >= 8192 && (a2 = i(a2, r2), r2.length = 0);
      }
      c2 = i(a2, r2);
    }
    return c2;
  }
  function un(t2) {
    var e2 = Vr(t2.h);
    return Jr(t2.h, e2);
  }
  function cn(t2, e2, r2) {
    var n2 = Vr(t2.h);
    for (n2 = t2.h.h + n2; t2.h.h < n2; ) r2.push(e2(t2.h));
  }
  var ln = class {
    constructor(t2, e2, r2, n2) {
      if (Qr.length) {
        let i2 = Qr.pop();
        i2.init(t2, e2, r2, n2), t2 = i2;
      } else t2 = new Zr(t2, e2, r2, n2);
      this.h = t2, this.u = this.h.h, this.i = this.m = -1, this.C(n2);
    }
    C({ ma: t2 = false } = {}) {
      this.ma = t2;
    }
  };
  var dn = [];
  function fn(t2, e2) {
    return new vn(t2, e2);
  }
  function pn(t2, e2) {
    return new Ln(t2, e2);
  }
  function mn(t2) {
    return new vn(4294967295 & t2, Math.floor(t2 / 4294967296));
  }
  var gn;
  var vn = class {
    constructor(t2, e2) {
      this.i = t2 >>> 0, this.h = e2 >>> 0;
    }
  };
  function _n(t2) {
    return new Ln(4294967295 & t2, Math.floor(t2 / 4294967296));
  }
  var yn;
  var En;
  var wn;
  var An;
  var Tn;
  var bn;
  var kn;
  var Sn;
  var Ln = class {
    constructor(t2, e2) {
      this.i = t2 >>> 0, this.h = e2 >>> 0;
    }
  };
  function xn(t2, e2, r2) {
    return "undefined" != typeof BigInt64Array ? (kn || (kn = new BigInt64Array(1), Sn = new Uint32Array(kn.buffer), kn[0] = BigInt(1), bn = 1 === Sn[0]), kn[0] = t2, new e2(Sn[t2 = bn ? 0 : 1], Sn[1 - t2])) : (Tn || (En = BigInt(Number.MIN_SAFE_INTEGER), wn = BigInt(Number.MAX_SAFE_INTEGER), An = BigInt(4294967295), Tn = BigInt(32)), t2 >= En && t2 <= wn ? r2(Number(t2)) : (t2 = BigInt.asUintN(64, t2), new e2(Number(t2 & An), Number(t2 >> Tn))));
  }
  function Fn(t2, e2, r2) {
    for (; r2 > 0 || e2 > 127; ) t2.h.push(127 & e2 | 128), e2 = (e2 >>> 7 | r2 << 25) >>> 0, r2 >>>= 7;
    t2.h.push(e2);
  }
  function In(t2, e2) {
    t2.h.push(e2 >>> 0 & 255), t2.h.push(e2 >>> 8 & 255), t2.h.push(e2 >>> 16 & 255), t2.h.push(e2 >>> 24 & 255);
  }
  function Rn(t2, e2) {
    for (; e2 > 127; ) t2.h.push(127 & e2 | 128), e2 >>>= 7;
    t2.h.push(e2);
  }
  function Cn(t2, e2) {
    if (e2 >= 0) Rn(t2, e2);
    else {
      for (let r2 = 0; r2 < 9; r2++) t2.h.push(127 & e2 | 128), e2 >>= 7;
      t2.h.push(1);
    }
  }
  var Nn = class {
    constructor() {
      this.h = [];
    }
    length() {
      return this.h.length;
    }
    end() {
      var t2 = this.h;
      return this.h = [], t2;
    }
  };
  function On(t2, e2) {
    Fn(this, t2, e2);
  }
  function Dn(t2, e2) {
    var r2 = e2 >> 31;
    Fn(this, (t2 << 1 ^ r2) >>> 0, e2 = ((e2 << 1 | t2 >>> 31) ^ r2) >>> 0);
  }
  function $n(t2, e2) {
    0 !== e2.length && (t2.m.push(e2), t2.i += e2.length);
  }
  function Mn(t2, e2, r2) {
    Rn(t2.h, 8 * e2 + r2);
  }
  function Pn(t2, e2) {
    return Mn(t2, e2, 2), e2 = t2.h.end(), $n(t2, e2), e2.push(t2.i), e2;
  }
  function Bn(t2, e2) {
    var r2 = e2.pop();
    for (r2 = t2.i + t2.h.length() - r2; r2 > 127; ) e2.push(127 & r2 | 128), r2 >>>= 7, t2.i++;
    e2.push(r2), t2.i++;
  }
  function Un(t2, e2, r2) {
    if (null != r2) switch (Mn(t2, e2, 0), typeof r2) {
      case "number":
        Lt(r2, On, t2.h);
        break;
      case "bigint":
        e2 = xn(r2, Ln, _n), Fn(t2.h, e2.i, e2.h);
        break;
      default:
        e2 = r2 ? /^-?\d+$/.test(r2) ? $t(r2, pn) : null : yn || (yn = new Ln(0, 0)), Fn(t2.h, e2.i, e2.h);
    }
  }
  function jn(t2, e2, r2) {
    Mn(t2, e2, 2), Rn(t2.h, r2.length), $n(t2, t2.h.end()), $n(t2, r2);
  }
  function Gn(t2, e2, r2, n2) {
    null != r2 && (e2 = Pn(t2, e2), n2(r2, t2), Bn(t2, e2));
  }
  var Hn = class {
    constructor() {
      this.m = [], this.i = 0, this.h = new Nn();
    }
  };
  function Vn() {
    var t2 = class {
      constructor() {
        throw Error();
      }
    };
    return Object.setPrototypeOf(t2, t2.prototype), t2;
  }
  var Wn = Vn();
  var Kn = Vn();
  var Xn = Vn();
  var zn = Vn();
  var Yn = Vn();
  var qn = Vn();
  var Jn = Vn();
  var Zn = Vn();
  var Qn = Vn();
  var ti = Vn();
  var ei = Vn();
  var ri = Vn();
  function ni(t2, e2, r2) {
    var n2 = t2.B;
    H && H in n2 && (n2 = n2[H]) && delete n2[e2.h], n2 = dt(0 | t2.B[J]), e2.i ? e2.u(t2, e2.i, e2.h, r2, n2) : e2.u(t2, e2.h, r2, n2);
  }
  var ii = class {
    constructor(t2, e2) {
      this.B = Be(t2, e2, void 0, 2048);
    }
    toJSON() {
      return Me(this);
    }
    v() {
      var t2 = La, e2 = this.B, r2 = t2.h, n2 = H;
      return M && n2 && null != e2[n2]?.[r2] && D(V, 3), e2 = dt(0 | this.B[J]), t2.i ? t2.m(this, t2.i, t2.h, e2) : t2.m(this, t2.h, t2.defaultValue, e2);
    }
  };
  ii.prototype[z] = it, ii.prototype.toString = function() {
    return this.B.toString();
  };
  var si = class {
    constructor(t2, e2, r2) {
      this.h = t2, this.i = e2, t2 = Wn, this.m = !!t2 && r2 === t2 || false;
    }
  };
  function oi(t2, e2) {
    return new si(t2, e2, Wn);
  }
  function ai(t2, e2, r2, n2, i2) {
    Gn(t2, r2, yi(e2, n2), i2);
  }
  var hi;
  var ui;
  var ci = oi(function(t2, e2, r2, n2, i2) {
    return 2 === t2.i && (an(t2, vr(e2, n2, r2), i2), true);
  }, ai);
  var li = oi(function(t2, e2, r2, n2, i2) {
    return 2 === t2.i && (an(t2, vr(e2, n2, r2), i2), true);
  }, ai);
  var di = /* @__PURE__ */ Symbol();
  var fi = /* @__PURE__ */ Symbol();
  var pi = /* @__PURE__ */ Symbol();
  var mi = /* @__PURE__ */ Symbol();
  var gi = /* @__PURE__ */ Symbol();
  function vi(t2, e2, r2, n2) {
    var i2 = n2[t2];
    if (i2) return i2;
    (i2 = {}).xa = n2, i2.Z = (function(t3) {
      switch (typeof t3) {
        case "boolean":
          return Ie || (Ie = [0, void 0, true]);
        case "number":
          return t3 > 0 ? void 0 : 0 === t3 ? Re || (Re = [0, void 0]) : [-t3, void 0];
        case "string":
          return [0, t3];
        case "object":
          return t3;
      }
    })(n2[0]);
    var s2 = n2[1], o2 = 1;
    s2 && s2.constructor === Object && (i2.extensions = s2, "function" == typeof (s2 = n2[++o2]) && s2.length > 0 && (i2.na = true, hi ?? (hi = s2), ui ?? (ui = n2[o2 + 1]), s2 = n2[o2 += 2]));
    for (var a2 = {}; s2 && Array.isArray(s2) && s2.length && "number" == typeof s2[0] && s2[0] > 0; ) {
      for (var h2 = 0; h2 < s2.length; h2++) a2[s2[h2]] = s2;
      s2 = n2[++o2];
    }
    for (h2 = 1; void 0 !== s2; ) {
      let t3;
      "number" == typeof s2 && (h2 += s2, s2 = n2[++o2]);
      var u2 = void 0;
      if (s2 instanceof si ? t3 = s2 : (t3 = ci, o2--), t3?.m) {
        s2 = n2[++o2], u2 = n2;
        var c2 = o2;
        "function" == typeof s2 && (s2 = s2(), u2[c2] = s2), u2 = s2;
      }
      for (c2 = h2 + 1, "number" == typeof (s2 = n2[++o2]) && s2 < 0 && (c2 -= s2, s2 = n2[++o2]); h2 < c2; h2++) {
        let n3 = a2[h2];
        u2 ? r2(i2, h2, t3, u2, n3) : e2(i2, h2, t3, n3);
      }
    }
    return n2[t2] = i2;
  }
  function _i(t2) {
    return Array.isArray(t2) ? t2[0] instanceof si ? t2 : [li, t2] : [t2, void 0];
  }
  function yi(t2, e2) {
    return t2 instanceof ii ? t2.B : Array.isArray(t2) ? Pe(t2, e2) : void 0;
  }
  function Ei(t2, e2, r2, n2) {
    var i2 = r2.h;
    t2[e2] = n2 ? (t3, e3, r3) => i2(t3, e3, r3, n2) : i2;
  }
  function wi(t2, e2, r2, n2, i2) {
    var s2, o2, a2 = r2.h;
    t2[e2] = (t3, e3, r3) => a2(t3, e3, r3, o2 || (o2 = vi(fi, Ei, wi, n2).Z), s2 || (s2 = Ai(n2)), i2);
  }
  function Ai(t2) {
    var e2 = t2[pi];
    if (null != e2) return e2;
    var r2 = vi(fi, Ei, wi, t2);
    return e2 = r2.na ? (t3, e3) => hi(t3, e3, r2) : (t3, e3) => {
      t: {
        on();
        try {
          for (; nn(e3) && 4 != e3.i; ) {
            let h3 = e3.m, u3 = r2[h3];
            if (null == u3) {
              let t4 = r2.extensions;
              if (t4) {
                let e4 = t4[h3];
                if (e4) {
                  let t5 = bi(e4);
                  null != t5 && (u3 = r2[h3] = t5);
                }
              }
            }
            if (null == u3 || !u3(e3, t3, h3)) {
              var n2 = e3;
              let r3 = n2.u;
              if (sn(n2), n2.ma) var i2 = void 0;
              else {
                let t4 = n2.h.h - r3;
                n2.h.h = r3, i2 = Jr(n2.h, t4);
              }
              n2 = void 0;
              var s2 = t3, o2 = h3, a2 = i2;
              a2 && ((n2 = s2[H] ?? (s2[H] = new Ce()))[o2] ?? (n2[o2] = [])).push(a2);
            }
          }
          let u2 = Le(t3);
          u2 && (u2.h = r2.xa[gi]);
          var h2 = true;
          break t;
        } catch (t4) {
          if (t4 instanceof RangeError) throw new SyntaxError();
          throw t4;
        } finally {
          tn > 0 && tn--;
        }
        h2 = void 0;
      }
      return h2;
    }, t2[pi] = e2, t2[gi] = Ti.bind(t2), e2;
  }
  function Ti(t2, e2, r2, n2) {
    var i2 = this[fi], s2 = this[pi], o2 = Pe(void 0, i2.Z), a2 = Le(t2);
    if (a2) {
      var h2 = false, u2 = i2.extensions;
      if (u2) {
        if (i2 = (e3, r3, i3) => {
          if (0 !== i3.length) if (u2[r3]) for (let t3 of i3) {
            e3 = en(t3);
            try {
              h2 = true, s2(o2, e3);
            } finally {
              rn(e3);
            }
          }
          else n2?.(t2, r3, i3);
        }, null == e2) xe(a2, i2);
        else if (null != a2) {
          let t3 = a2[e2];
          t3 && i2(a2, e2, t3);
        }
        if (h2) {
          let n3 = 0 | t2[J];
          if (2 & n3 && 2048 & n3 && !r2?.Ma) throw Error();
          let i3 = dt(n3), s3 = (e3, s4) => {
            if (null != tr(t2, e3, i3)) {
              if (1 === r2?.La) return;
              throw Error();
            }
            null != s4 && (n3 = rr(t2, n3, e3, s4, i3)), delete a2[e3];
          };
          null == e2 ? ct(o2, 0 | o2[J], (t3, e3) => {
            s3(t3, e3);
          }) : s3(e2, tr(o2, e2, i3));
        }
      }
    }
  }
  function bi(t2) {
    var e2 = (t2 = _i(t2))[0].h;
    if (t2 = t2[1]) {
      let r2 = Ai(t2), n2 = vi(fi, Ei, wi, t2).Z;
      return (t3, i2, s2) => e2(t3, i2, s2, n2, r2);
    }
    return e2;
  }
  function ki(t2, e2, r2) {
    t2[e2] = r2.i;
  }
  function Si(t2, e2, r2, n2) {
    var i2, s2, o2 = r2.i;
    t2[e2] = (t3, e3, r3) => o2(t3, e3, r3, s2 || (s2 = vi(di, ki, Si, n2).Z), i2 || (i2 = Li(n2)));
  }
  function Li(t2) {
    var e2 = t2[mi];
    if (!e2) {
      let r2 = vi(di, ki, Si, t2);
      e2 = (t3, e3) => xi(t3, e3, r2), t2[mi] = e2;
    }
    return e2;
  }
  function xi(t2, e2, r2) {
    ct(t2, 0 | t2[J], (t3, n2) => {
      if (null != n2) {
        var i2 = (function(t4, e3) {
          var r3 = t4[e3];
          if (r3) return r3;
          if ((r3 = t4.extensions) && (r3 = r3[e3])) {
            var n3 = (r3 = _i(r3))[0].i;
            if (r3 = r3[1]) {
              let e4 = Li(r3), i3 = vi(di, ki, Si, r3).Z;
              r3 = t4.na ? ui(i3, e4) : (t5, r4, s2) => n3(t5, r4, s2, i3, e4);
            } else r3 = n3;
            return t4[e3] = r3;
          }
        })(r2, t3);
        i2 ? i2(e2, n2, t3) : t3 < 500 || D(K, 3);
      }
    }), (t2 = Le(t2)) && xe(t2, (t3, r3, n2) => {
      for ($n(e2, e2.h.end()), t3 = 0; t3 < n2.length; t3++) $n(e2, L(n2[t3]) || new Uint8Array(0));
    });
  }
  var Fi = _t(0);
  function Ii(t2, e2, r2) {
    if (Array.isArray(e2)) {
      var n2 = 0 | e2[J];
      if (4 & n2) return e2;
      for (var i2 = 0, s2 = 0; i2 < e2.length; i2++) {
        let r3 = t2(e2[i2]);
        null != r3 && (e2[s2++] = r3);
      }
      return s2 < i2 && (e2.length = s2), t2 = 1 | n2, r2 && (t2 = -1537 & t2 | 4), t2 !== n2 && tt(e2, t2), r2 && 2 & t2 && Object.freeze(e2), e2;
    }
  }
  var Ri = (t2, e2) => {
    var r2 = new Hn();
    xi(t2.B, r2, vi(di, ki, Si, e2)), $n(r2, r2.h.end()), t2 = new Uint8Array(r2.i);
    var n2 = (e2 = r2.m).length, i2 = 0;
    for (let r3 = 0; r3 < n2; r3++) {
      let n3 = e2[r3];
      t2.set(n3, i2), i2 += n3.length;
    }
    return r2.m = [t2], t2;
  };
  function Ci(t2, e2, r2) {
    return new si(t2, e2, r2);
  }
  function Ni(t2, e2, r2) {
    return new si(t2, e2, r2);
  }
  function Oi(t2, e2, r2) {
    rr(t2, 0 | t2[J], e2, r2, dt(0 | t2[J]));
  }
  var Di = oi(function(t2, e2, r2, n2, i2) {
    if (2 !== t2.i) return false;
    if (t2 = Pt(t2 = an(t2, Pe([void 0, void 0], n2), i2)), i2 = dt(n2 = 0 | e2[J]), 2 & n2) throw Error();
    var s2 = tr(e2, r2, i2);
    if (s2 instanceof Te) 2 & s2.M ? ((s2 = s2.ba()).push(t2), rr(e2, n2, r2, s2, i2)) : s2.Ga(t2);
    else if (Array.isArray(s2)) {
      var o2 = 0 | s2[J];
      8192 & o2 || tt(s2, o2 |= 8192), 2 & o2 && rr(e2, n2, r2, s2 = cr(s2), i2), s2.push(t2);
    } else rr(e2, n2, r2, rt([t2]), i2);
    return true;
  }, function(t2, e2, r2, n2, i2) {
    if (e2 instanceof Te) e2.forEach((e3, s2) => {
      Gn(t2, r2, Pe([s2, e3], n2), i2);
    });
    else if (Array.isArray(e2)) {
      for (let s2 = 0; s2 < e2.length; s2++) {
        let o2 = e2[s2];
        Array.isArray(o2) && Gn(t2, r2, Pe(o2, n2), i2);
      }
      rt(e2);
    }
  });
  function $i(t2, e2, r2) {
    null != (e2 = Kt(e2)) && (Mn(t2, r2, 5), In(t2.h, xt(e2)));
  }
  function Mi(t2, e2, r2) {
    null != (e2 = ae(e2)) && Un(t2, r2, e2);
  }
  function Pi(t2, e2, r2) {
    null != (e2 = Jt(e2)) && null != e2 && (Mn(t2, r2, 0), Cn(t2.h, e2));
  }
  function Bi(t2, e2, r2) {
    null != (e2 = null == e2 || "boolean" == typeof e2 ? e2 : "number" == typeof e2 ? !!e2 : void 0) && (Mn(t2, r2, 0), t2.h.h.push(e2 ? 1 : 0));
  }
  function Ui(t2, e2, r2) {
    null != (e2 = de(e2)) && jn(t2, r2, c(e2));
  }
  function ji(t2, e2, r2, n2, i2) {
    Gn(t2, r2, yi(e2, n2), i2);
  }
  function Gi(t2, e2, r2) {
    null != (e2 = ue(e2)) && jn(t2, r2, Br(e2, true).buffer);
  }
  function Hi(t2, e2, r2) {
    null != (e2 = Zt(e2)) && null != e2 && (Mn(t2, r2, 0), Rn(t2.h, e2));
  }
  function Vi(t2, e2, r2) {
    null != (e2 = Jt(e2)) && (e2 = parseInt(e2, 10), Mn(t2, r2, 0), Cn(t2.h, e2));
  }
  function Wi(t2, e2, r2) {
    return (5 === t2.i || 2 === t2.i) && (e2 = dr(e2, 0 | e2[J], r2), 2 == t2.i ? cn(t2, Xr, e2) : e2.push(Xr(t2.h)), true);
  }
  function Ki(t2, e2, r2) {
    return 0 === t2.i && (Oi(e2, r2, Wr(t2.h)), true);
  }
  function Xi(t2, e2, r2) {
    return (0 === t2.i || 2 === t2.i) && (e2 = dr(e2, 0 | e2[J], r2), 2 == t2.i ? cn(t2, Gr, e2) : e2.push(Gr(t2.h)), true);
  }
  function zi(t2, e2, r2) {
    return 2 === t2.i && (Oi(e2, r2, (t2 = un(t2)) === I() ? void 0 : t2), true);
  }
  var Yi = Ci(function(t2, e2, r2) {
    if (1 !== t2.i) return false;
    var n2 = t2.h;
    t2 = Kr(n2);
    var i2 = Kr(n2);
    n2 = 2 * (i2 >> 31) + 1;
    var s2 = i2 >>> 20 & 2047;
    return t2 = 4294967296 * (1048575 & i2) + t2, Oi(e2, r2, 2047 == s2 ? t2 ? NaN : n2 * (1 / 0) : 0 == s2 ? 5e-324 * n2 * t2 : n2 * Math.pow(2, s2 - 1075) * (t2 + 4503599627370496)), true;
  }, function(t2, e2, r2) {
    null != (e2 = Kt(e2)) && (Mn(t2, r2, 1), t2 = t2.h, (r2 = kt || (kt = new DataView(new ArrayBuffer(8)))).setFloat64(0, +e2, true), e2 = r2.getUint32(0, true), r2 = r2.getUint32(4, true), In(t2, e2), In(t2, r2));
  }, ti);
  var qi = Ci(function(t2, e2, r2) {
    return 5 === t2.i && (Oi(e2, r2, Xr(t2.h)), true);
  }, $i, Qn);
  var Ji = Ni(Wi, function(t2, e2, r2) {
    if (null != (e2 = Ii(Kt, e2, true))) for (let o2 = 0; o2 < e2.length; o2++) {
      var n2 = t2, i2 = r2, s2 = e2[o2];
      null != s2 && (Mn(n2, i2, 5), In(n2.h, xt(s2)));
    }
  }, Qn);
  var Zi = Ni(Wi, function(t2, e2, r2) {
    if (null != (e2 = Ii(Kt, e2, true)) && e2.length) for (Mn(t2, r2, 2), Rn(t2.h, 4 * e2.length), r2 = 0; r2 < e2.length; r2++) In(t2.h, xt(e2[r2]));
  }, Qn);
  var Qi = Ci(function(t2, e2, r2) {
    return 5 === t2.i && (Oi(e2, r2, 0 === (t2 = Xr(t2.h)) ? void 0 : t2), true);
  }, $i, Qn);
  var ts = Ci(function(t2, e2, r2) {
    return Ki(t2, e2, r2);
  }, Mi, qn);
  var es = Ci(function(t2, e2, r2) {
    return Ki(t2, e2, r2);
  }, Mi, qn);
  var rs = Ni(function(t2, e2, r2) {
    return 0 !== t2.i && 2 !== t2.i ? t2 = false : (e2 = dr(e2, 0 | e2[J], r2), 2 == t2.i ? cn(t2, Wr, e2) : e2.push(Wr(t2.h)), t2 = true), t2;
  }, function(t2, e2, r2) {
    if (null != (e2 = Ii(ae, e2, false))) for (let n2 = 0; n2 < e2.length; n2++) Un(t2, r2, e2[n2]);
  }, qn);
  var ns = Ci(function(t2, e2, r2) {
    return 0 !== t2.i ? e2 = false : (Oi(e2, r2, (t2 = Wr(t2.h)) === Fi ? void 0 : t2), e2 = true), e2;
  }, Mi, qn);
  var is = Ci(function(t2, e2, r2) {
    return 0 !== t2.i ? t2 = false : (Oi(e2, r2, Ur(t2.h, It)), t2 = true), t2;
  }, function(t2, e2, r2) {
    if (null != (e2 = he(e2)) && null != e2) switch (Mn(t2, r2, 0), typeof e2) {
      case "number":
        Lt(e2, On, t2.h);
        break;
      case "bigint":
        r2 = xn(e2, vn, mn), Fn(t2.h, r2.i, r2.h);
        break;
      default:
        r2 = e2 ? /^\d+$/.test(e2) ? $t(e2, fn) : null : gn || (gn = new vn(0, 0)), Fn(t2.h, r2.i, r2.h);
    }
  }, Jn);
  var ss = Ci(function(t2, e2, r2) {
    return 0 === t2.i && (Oi(e2, r2, Gr(t2.h)), true);
  }, Pi, zn);
  var os = Ni(Xi, function(t2, e2, r2) {
    if (null != (e2 = Ii(Jt, e2, true))) for (let o2 = 0; o2 < e2.length; o2++) {
      var n2 = t2, i2 = r2, s2 = e2[o2];
      null != s2 && (Mn(n2, i2, 0), Cn(n2.h, s2));
    }
  }, zn);
  var as = Ni(Xi, function(t2, e2, r2) {
    if (null != (e2 = Ii(Jt, e2, true)) && e2.length) {
      r2 = Pn(t2, r2);
      for (let r3 = 0; r3 < e2.length; r3++) Cn(t2.h, e2[r3]);
      Bn(t2, r2);
    }
  }, zn);
  var hs = Ci(function(t2, e2, r2) {
    return 0 === t2.i && (Oi(e2, r2, 0 === (t2 = Gr(t2.h)) ? void 0 : t2), true);
  }, Pi, zn);
  var us = Ci(function(t2, e2, r2) {
    return 0 === t2.i && (Oi(e2, r2, jr(t2.h)), true);
  }, Bi, Kn);
  var cs = Ci(function(t2, e2, r2) {
    return 0 === t2.i && (Oi(e2, r2, false === (t2 = jr(t2.h)) ? void 0 : t2), true);
  }, Bi, Kn);
  var ls = Ni(function(t2, e2, r2) {
    return 2 === t2.i && (t2 = hn(t2), dr(e2, 0 | e2[J], r2).push(t2), true);
  }, function(t2, e2, r2) {
    if (null != (e2 = Ii(de, e2, true))) for (let o2 = 0; o2 < e2.length; o2++) {
      var n2 = t2, i2 = r2, s2 = e2[o2];
      null != s2 && jn(n2, i2, c(s2));
    }
  }, Xn);
  var ds = Ci(function(t2, e2, r2) {
    return 2 === t2.i && (Oi(e2, r2, "" === (t2 = hn(t2)) ? void 0 : t2), true);
  }, Ui, Xn);
  var fs = Ci(function(t2, e2, r2) {
    return 2 === t2.i && (Oi(e2, r2, hn(t2)), true);
  }, Ui, Xn);
  var ps = (function(t2, e2, r2 = Wn) {
    return new si(t2, e2, r2);
  })(function(t2, e2, r2, n2, i2) {
    return 2 === t2.i && (n2 = Pe(void 0, n2), dr(e2, 0 | e2[J], r2).push(n2), an(t2, n2, i2), true);
  }, function(t2, e2, r2, n2, i2) {
    if (Array.isArray(e2)) {
      for (let s2 = 0; s2 < e2.length; s2++) ji(t2, e2[s2], r2, n2, i2);
      1 & (t2 = 0 | e2[J]) || tt(e2, 1 | t2);
    }
  });
  var ms = oi(function(t2, e2, r2, n2, i2, s2) {
    if (2 !== t2.i) return false;
    var o2 = 0 | e2[J];
    return mr(e2, o2, s2, r2, dt(o2)), an(t2, e2 = vr(e2, n2, r2), i2), true;
  }, ji);
  var gs = Ci(function(t2, e2, r2) {
    return 2 === t2.i && (Oi(e2, r2, un(t2)), true);
  }, Gi, ei);
  var vs = Ni(function(t2, e2, r2) {
    return 2 === t2.i && (t2 = un(t2), dr(e2, 0 | e2[J], r2).push(t2), true);
  }, function(t2, e2, r2) {
    if (null != (e2 = Ii(ue, e2, false))) for (let o2 = 0; o2 < e2.length; o2++) {
      var n2 = t2, i2 = r2, s2 = e2[o2];
      null != s2 && jn(n2, i2, Br(s2, true).buffer);
    }
  }, ei);
  var _s = Ci(function(t2, e2, r2) {
    return 0 === t2.i && (Oi(e2, r2, Vr(t2.h)), true);
  }, Hi, Yn);
  var ys = Ni(function(t2, e2, r2) {
    return (0 === t2.i || 2 === t2.i) && (e2 = dr(e2, 0 | e2[J], r2), 2 == t2.i ? cn(t2, Vr, e2) : e2.push(Vr(t2.h)), true);
  }, function(t2, e2, r2) {
    if (null != (e2 = Ii(Zt, e2, true))) for (let o2 = 0; o2 < e2.length; o2++) {
      var n2 = t2, i2 = r2, s2 = e2[o2];
      null != s2 && (Mn(n2, i2, 0), Rn(n2.h, s2));
    }
  }, Yn);
  var Es = Ci(function(t2, e2, r2) {
    return 0 === t2.i && (Oi(e2, r2, 0 === (t2 = Vr(t2.h)) ? void 0 : t2), true);
  }, Hi, Yn);
  var ws = Ci(function(t2, e2, r2) {
    return 0 === t2.i && (Oi(e2, r2, Gr(t2.h)), true);
  }, Vi, ri);
  var As = Ci(function(t2, e2, r2) {
    return 0 === t2.i && (Oi(e2, r2, 0 === (t2 = Gr(t2.h)) ? void 0 : t2), true);
  }, Vi, ri);
  var Ts = Ci(function(t2, e2, r2) {
    return 0 !== t2.i ? t2 = false : (Oi(e2, r2, (function(t3) {
      return Ur(t3, (t4, e3) => {
        var r3 = -(1 & t4);
        return Ct(t4 = (t4 >>> 1 | e3 << 31) ^ r3, e3 >>> 1 ^ r3);
      });
    })(t2.h)), t2 = true), t2;
  }, function(t2, e2, r2) {
    if (null != (e2 = ae(e2)) && null != e2) switch (Mn(t2, r2, 0), typeof e2) {
      case "number":
        var n2 = e2;
        r2 = n2 < 0, n2 = ((n2 = 2 * Math.abs(n2)) - (e2 = n2 >>> 0)) / 4294967296 >>> 0, r2 && (0 == e2 ? 0 == n2 ? n2 = e2 = 4294967295 : (n2--, e2 = 4294967295) : e2--), Fn(t2.h, e2, n2);
        break;
      case "bigint":
        r2 = e2 << BigInt(1) ^ e2 >> BigInt(63), Fn(t2.h, Number(BigInt.asUintN(32, r2)), Number(BigInt.asUintN(32, r2 >> BigInt(32))));
        break;
      default:
        $t(e2, Dn, t2.h);
    }
  }, Zn);
  var bs = class {
    constructor(t2, e2) {
      this.h = t2, this.i = e2, this.m = yr, this.u = Tr, this.defaultValue = void 0;
    }
    register() {
      p(this);
    }
  };
  function ks(t2, e2) {
    return new bs(t2, e2);
  }
  function Ss(t2, e2) {
    return (r2, n2) => {
      t: {
        let s2 = { fa: true };
        n2 && Object.assign(s2, n2), r2 = en(r2, void 0, void 0, s2);
        try {
          let n3 = new t2(), s3 = n3.B;
          Ai(e2)(s3, r2);
          var i2 = n3;
          break t;
        } catch (t3) {
          if (t3 instanceof RangeError) throw new SyntaxError();
          throw t3;
        } finally {
          rn(r2);
        }
        i2 = void 0;
      }
      return i2;
    };
  }
  function Ls(t2) {
    return (e2) => Ri(e2, t2);
  }
  function xs(t2) {
    return function() {
      return Ri(this, t2);
    };
  }
  var Fs = [0, gs, vs, us, fs];
  var Is = [0, ds, [0, As, [0, ns, hs], As, -1, [0, ws], As, -1], Ci(zi, Gi, ei)];
  var Rs;
  var Cs = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Ns = [0, ds, Ci(zi, function(t2, e2, r2) {
    if (null != e2) {
      if (e2 instanceof ii) {
        let n2 = e2.Na;
        return void (n2 ? (e2 = n2(e2), null != e2 && jn(t2, r2, Br(e2, true).buffer)) : D(K, 3));
      }
      if (Array.isArray(e2)) return void D(K, 3);
    }
    Gi(t2, e2, r2);
  }, ei)];
  var Os = [0, 1, [0, 12, ss, 10, us], [0, 7, [0, ss, -1]]];
  var Ds = globalThis.trustedTypes;
  var $s = class {
    constructor(t2) {
      this.h = t2;
    }
    toString() {
      return this.h + "";
    }
  };
  function Ms(t2) {
    var e2;
    return void 0 === Rs && (Rs = (function() {
      var t3 = null;
      if (!Ds) return t3;
      try {
        let e3 = (t4) => t4;
        t3 = Ds.createPolicy("goog#html", { createHTML: e3, createScript: e3, createScriptURL: e3 });
      } catch (t4) {
      }
      return t3;
    })()), t2 = (e2 = Rs) ? e2.createScriptURL(t2) : t2, new $s(t2);
  }
  function Ps(t2, ...e2) {
    if (0 === e2.length) return Ms(t2[0]);
    var r2 = t2[0];
    for (let n2 = 0; n2 < e2.length; n2++) r2 += encodeURIComponent(e2[n2]) + t2[n2 + 1];
    return Ms(r2);
  }
  var Bs = [0, ss, ws, us, -1, as, ws, -1, us, -1];
  var Us = [0, ws, -1, us];
  var js = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Gs = [0, us, fs, us, ws, -1, Ni(function(t2, e2, r2) {
    return (0 === t2.i || 2 === t2.i) && (e2 = dr(e2, 0 | e2[J], r2), 2 == t2.i ? cn(t2, zr, e2) : e2.push(Gr(t2.h)), true);
  }, function(t2, e2, r2) {
    if (null != (e2 = Ii(Jt, e2, true)) && e2.length) {
      r2 = Pn(t2, r2);
      for (let r3 = 0; r3 < e2.length; r3++) Cn(t2.h, e2[r3]);
      Bn(t2, r2);
    }
  }, ri), fs, -1, [0, us, -1], ws, us, -1, Us];
  var Hs = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Vs = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Ws = class extends ii {
    constructor(t2) {
      super(t2);
    }
    h() {
      return nr(this, 9);
    }
  };
  var Ks = [0, 3, us, -1, 2, [0, [2], ss, ms, [0, _s]], [0, ws, us, ws, us, ws, 4, [0, us, fs, -1, us, ss, -1, us], ws, us, -4, ws, ls, us, ls, us, -1, ss, us, -3, [0, us, ss], [0, fs, ss, -1], [0, us], [0, us, -1], [0, us, ss, -1]], [0, [3, 4], fs, -1, ms, [0, ss], ms, [0, ws, -2]], [0], fs, us];
  var Xs = [0, fs, -2];
  var zs = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Ys = [0];
  var qs = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Js = [0, ss, us, 1, us, -4];
  var Zs = class extends ii {
    constructor(t2) {
      super(t2, 2);
    }
  };
  var Qs = {};
  Qs[336783863] = [0, fs, us, -1, ss, [0, [1, 2, 3, 4, 5, 6, 7, 8, 9], ms, Ys, ms, Gs, ms, Xs, ms, Js, ms, Bs, ms, [0, fs, -2], ms, [0, fs, ws], ms, Ks, ms, Us], [0, fs], us, [0, [1, 3], [2, 4], ms, [0, as], -1, ms, [0, ls], -1, ps, [0, fs, -1]], fs];
  var to = [0, ns, -1, cs, -3, ns, as, ds, hs, ns, -1, cs, hs, cs, -2, ds];
  function eo(t2, e2) {
    Mr(t2, 3, e2);
  }
  function ro(t2, e2) {
    Mr(t2, 4, e2);
  }
  var no = class extends ii {
    constructor(t2) {
      super(t2, 500);
    }
    C(t2) {
      return Tr(this, 0, 7, t2);
    }
  };
  var io = [-1, {}];
  var so = [0, fs, 1, io];
  var oo = [0, fs, ls, io];
  function ao(t2, e2) {
    Lr(t2, 1, no, e2);
  }
  function ho(t2, e2) {
    Mr(t2, 10, e2);
  }
  function uo(t2, e2) {
    Mr(t2, 15, e2);
  }
  var co = class extends ii {
    constructor(t2) {
      super(t2, 500);
    }
    C(t2) {
      return Tr(this, 0, 1001, t2);
    }
  };
  var lo = [-500, ps, [-500, ds, -1, ls, -3, [-2, Qs, us], ps, Ns, hs, -1, so, oo, ps, [0, ds, cs], ds, to, hs, ls, 987, ls], 4, ps, [-500, fs, -1, [-1, {}], 998, fs], ps, [-500, fs, ls, -1, [-2, {}, us], 997, ls, -1], hs, ps, [-500, fs, ls, io, 998, ls], ls, hs, so, oo, ps, [0, ds, -1, io], ls, -2, to, ds, -1, cs, [0, cs, Es], 978, io, ps, Ns];
  co.prototype.h = xs(lo);
  var fo = Ss(co, lo);
  var po = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var mo = class extends ii {
    constructor(t2) {
      super(t2);
    }
    h() {
      return wr(this, po, 1);
    }
  };
  var go = [0, ps, [0, ss, qi, fs, -1]];
  var vo = Ss(mo, go);
  var _o = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var yo = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Eo = class extends ii {
    constructor(t2) {
      super(t2);
    }
    m() {
      return yr(this, _o, 2);
    }
    h() {
      return wr(this, yo, 5);
    }
  };
  var wo = Ss(class extends ii {
    constructor(t2) {
      super(t2);
    }
  }, [0, ls, as, Zi, [0, ws, [0, ss, -3], [0, qi, -3], [0, ss, -1, [0, ps, [0, ss, -2]]], ps, [0, qi, -1, fs, qi]], fs, -1, es, ps, [0, ss, qi], ls, es]);
  var Ao = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var To = Ss(class extends ii {
    constructor(t2) {
      super(t2);
    }
  }, [0, ps, [0, qi, -4]]);
  var bo = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var ko = Ss(class extends ii {
    constructor(t2) {
      super(t2);
    }
  }, [0, ps, [0, qi, -4]]);
  var So = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Lo = [0, ss, -1, Zi, ws];
  var xo = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  xo.prototype.h = xs([0, qi, -4, es]);
  var Fo = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Io = Ss(class extends ii {
    constructor(t2) {
      super(t2);
    }
  }, [0, ps, [0, 1, ss, fs, go], es]);
  var Ro = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Co = class extends ii {
    constructor(t2) {
      super(t2);
    }
    h() {
      var t2 = Qe(this, 1, void 0, ur);
      return null == t2 ? I() : t2;
    }
  };
  var No = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Oo = [1, 2];
  var Do = Ss(class extends ii {
    constructor(t2) {
      super(t2);
    }
  }, [0, ps, [0, Oo, ms, [0, Zi], ms, [0, gs], ss, fs], es]);
  var $o = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Mo = [0, fs, ss, qi, ls, -1];
  var Po = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Bo = [0, us, -1];
  var Uo = class extends ii {
    constructor(t2) {
      super(t2);
    }
    h() {
      return ir(this, 2, jo);
    }
    m() {
      return Ir(this, Ws, 6, jo);
    }
  };
  var jo = [1, 2, 3, 4, 5, 6];
  var Go = class extends ii {
    constructor(t2) {
      super(t2);
    }
    h() {
      return null != Qe(this, 1, void 0, ur);
    }
    m() {
      return null != de(Qe(this, 2));
    }
  };
  var Ho = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Vo = [0, gs, fs, [0, ss, es, -1], [0, is, es]];
  var Wo = [0, Vo, us, [0, jo, ms, Js, ms, Gs, ms, Bs, ms, Ys, ms, Xs, ms, Ks], ws];
  var Ko = Ls(Wo);
  var Xo = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var zo = [0, Wo, qi, -1, ss];
  var Yo = ks(502141897, Xo);
  Qs[502141897] = zo;
  var qo = Ss(class extends ii {
    constructor(t2) {
      super(t2);
    }
  }, [0, [0, ws, -1, Ji, ys], Lo]);
  var Jo = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Zo = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Qo = [0, Wo, qi, [0, Wo], us];
  var ta = ks(508968150, Zo);
  Qs[508968150] = [0, Wo, zo, Qo, qi, [0, [0, Vo]]], Qs[508968149] = Qo;
  var ea = class extends ii {
    constructor(t2) {
      super(t2);
    }
    m() {
      return yr(this, $o, 2);
    }
    h() {
      er(this, 2);
    }
  };
  var ra = [0, Wo, Mo];
  Qs[478825465] = ra;
  var na = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var ia = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var sa = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var oa = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var aa = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var ha = [0, Wo, [0, Wo], ra, -1];
  var ua = [0, Wo, qi, ss];
  var ca = [0, Wo, qi];
  var la = [0, Wo, ua, ca, qi];
  var da = ks(479097054, aa);
  Qs[479097054] = [0, Wo, la, ha], Qs[463370452] = ha, Qs[464864288] = ua;
  var fa = ks(462713202, oa);
  Qs[462713202] = la, Qs[474472470] = ca;
  var pa = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var ma = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var ga = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var va = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var _a = [0, Wo, qi, -1, ss];
  var ya = [0, Wo, qi, us];
  va.prototype.h = xs([0, Wo, ca, [0, Wo], zo, Qo, _a, ya]);
  var Ea = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var wa = ks(456383383, Ea);
  Qs[456383383] = [0, Wo, Mo];
  var Aa = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Ta = ks(476348187, Aa);
  Qs[476348187] = [0, Wo, Bo];
  var ba = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var ka = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Sa = [0, ws, -1];
  var La = ks(458105876, class extends ii {
    constructor(t2) {
      super(t2);
    }
    h() {
      var t2 = this.B, e2 = 0 | t2[J], r2 = ot(this, e2);
      return t2 = (function(t3, e3, r3, n2) {
        var i2 = ka;
        !n2 && Xe(t3) && (r3 = 0 | (e3 = t3.B)[J]);
        var s2 = tr(e3, 2);
        if (t3 = false, null == s2) {
          if (n2) return Se();
          s2 = [];
        } else if (s2.constructor === Te) {
          if (!(2 & s2.M) || n2) return s2;
          s2 = s2.ba();
        } else Array.isArray(s2) ? t3 = !!(2 & s2[J]) : s2 = [];
        if (n2) {
          if (!s2.length) return Se();
          t3 || (t3 = true, et(s2));
        } else t3 && (t3 = false, rt(s2), s2 = cr(s2));
        return !t3 && 32 & r3 && Q(s2, 32), r3 = rr(e3, r3, 2, n2 = new Te(s2, i2, pe, void 0)), t3 || Ye(e3, r3), n2;
      })(this, t2, e2, r2), !r2 && ka && (t2.ya = true), t2;
    }
  });
  Qs[458105876] = [0, Sa, Di, [true, es, [0, fs, -1, ls]], [0, as, us, ws], us];
  var xa = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Fa = ks(458105758, xa);
  Qs[458105758] = [0, Wo, fs, Sa];
  var Ia = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Ra = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Ca = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Na = Ls([0, ps, [0, As, ps, [0, Qi, -1], cs]]);
  var Oa = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Da = ks(443442058, Oa);
  Qs[443442058] = [0, Wo, fs, ss, qi, ls, -1, us, qi], Qs[514774813] = _a;
  var $a = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Ma = ks(516587230, $a);
  function Pa(t2, e2) {
    return e2 = e2 ? Ve(e2) : new $o(), void 0 !== t2.displayNamesLocale ? er(e2, 1, le(t2.displayNamesLocale)) : void 0 === t2.displayNamesLocale && er(e2, 1), void 0 !== t2.maxResults ? Rr(e2, 2, t2.maxResults) : "maxResults" in t2 && er(e2, 2), void 0 !== t2.scoreThreshold ? Or(e2, 3, t2.scoreThreshold) : "scoreThreshold" in t2 && er(e2, 3), void 0 !== t2.categoryAllowlist ? $r(e2, 4, t2.categoryAllowlist) : "categoryAllowlist" in t2 && er(e2, 4), void 0 !== t2.categoryDenylist ? $r(e2, 5, t2.categoryDenylist) : "categoryDenylist" in t2 && er(e2, 5), e2;
  }
  function Ba(t2) {
    var e2 = Number(t2);
    return Number.isSafeInteger(e2) ? e2 : String(t2);
  }
  function Ua(t2, e2 = -1, r2 = "") {
    return { categories: t2.map((t3) => ({ index: xr(t3, 1) ?? 0 ?? -1, score: Fr(t3, 2) ?? 0, categoryName: de(Qe(t3, 3)) ?? "" ?? "", displayName: de(Qe(t3, 4)) ?? "" ?? "" })), headIndex: e2, headName: r2 };
  }
  function ja(t2) {
    var e2 = { classifications: wr(t2, Fo, 1).map((t3) => Ua(yr(t3, mo, 4)?.h() ?? [], xr(t3, 2) ?? 0, de(Qe(t3, 3)) ?? "")) };
    return null != (function(t3) {
      return null == t3 ? t3 : "bigint" == typeof t3 ? (yt(t3) ? t3 = Number(t3) : (t3 = Bt(64, t3), t3 = yt(t3) ? Number(t3) : String(t3)), t3) : Yt(t3) ? "number" == typeof t3 ? re(t3) : ie(t3) : void 0;
    })(Qe(t2, 2, void 0, oe)) && (e2.timestampMs = Ba(Qe(t2, 2, void 0, oe) ?? Je)), e2;
  }
  function Ga(t2) {
    var e2 = sr(t2, 3, Kt), r2 = sr(t2, 2, Jt), n2 = sr(t2, 1, de), i2 = sr(t2, 9, de), s2 = { categories: [], keypoints: [] };
    for (let t3 = 0; t3 < e2.length; t3++) s2.categories.push({ score: e2[t3], index: r2[t3] ?? -1, categoryName: n2[t3] ?? "", displayName: i2[t3] ?? "" });
    if ((e2 = yr(t2, Eo, 4)?.m()) && (s2.boundingBox = { originX: xr(e2, 1, Ze) ?? 0, originY: xr(e2, 2, Ze) ?? 0, width: xr(e2, 3, Ze) ?? 0, height: xr(e2, 4, Ze) ?? 0, angle: 0 }), yr(t2, Eo, 4)?.h().length) for (let e3 of yr(t2, Eo, 4).h()) s2.keypoints.push({ x: Qe(e3, 1, Ze, Kt) ?? 0, y: Qe(e3, 2, Ze, Kt) ?? 0, score: Qe(e3, 4, Ze, Kt) ?? 0, label: de(Qe(e3, 3, Ze)) ?? "" });
    return s2;
  }
  function Ha(t2) {
    var e2 = [];
    for (let r2 of wr(t2, bo, 1)) t2 = { x: Fr(r2, 1) ?? 0, y: Fr(r2, 2) ?? 0, z: Fr(r2, 3) ?? 0, visibility: Fr(r2, 4) ?? 0 }, null != Qe(r2, 5, void 0, Kt) && (t2.presence = Fr(r2, 5) ?? 0), e2.push(t2);
    return e2;
  }
  function Va(t2) {
    var e2 = [];
    for (let r2 of wr(t2, Ao, 1)) t2 = { x: Fr(r2, 1) ?? 0, y: Fr(r2, 2) ?? 0, z: Fr(r2, 3) ?? 0, visibility: Fr(r2, 4) ?? 0 }, null != Qe(r2, 5, void 0, Kt) && (t2.presence = Fr(r2, 5) ?? 0), e2.push(t2);
    return e2;
  }
  function Wa(t2) {
    return Array.from(t2, (t3) => t3 > 127 ? t3 - 256 : t3);
  }
  function Ka(t2, e2) {
    if (t2.length !== e2.length) throw Error(`Cannot compute cosine similarity between embeddings of different sizes (${t2.length} vs. ${e2.length}).`);
    var r2 = 0, n2 = 0, i2 = 0;
    for (let s2 = 0; s2 < t2.length; s2++) r2 += t2[s2] * e2[s2], n2 += t2[s2] * t2[s2], i2 += e2[s2] * e2[s2];
    if (n2 <= 0 || i2 <= 0) throw Error("Cannot compute cosine similarity on embedding with 0 norm.");
    return r2 / Math.sqrt(n2 * i2);
  }
  function Xa(t2, e2, r2) {
    return r2 = `wasm${r2 ? "_module" : ""}_internal`, Promise.resolve({ wasmLoaderPath: `${e2}/${t2}_${r2}.js`, wasmBinaryPath: `${e2}/${t2}_${r2}.wasm` });
  }
  Qs[516587230] = [0, Wo, _a, ya, qi], Qs[518928384] = ya;
  var za = class {
  };
  function Ya(t2) {
    return er(new qa(), 1, qt(t2));
  }
  za.forVisionTasks = function(t2, e2 = false) {
    return Xa("vision", t2 ?? Ps``, e2);
  }, za.forTextTasks = function(t2, e2 = false) {
    return Xa("text", t2 ?? Ps``, e2);
  }, za.forRetrievalTasks = function(t2, e2 = false) {
    return Xa("retrieval", t2 ?? Ps``, e2);
  }, za.forDecisionTasks = function(t2, e2 = false) {
    return Xa("decision", t2 ?? Ps``, e2);
  }, za.forAudioTasks = function(t2, e2 = false) {
    return Xa("audio", t2 ?? Ps``, e2);
  };
  var qa = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Ja = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var Za = [0, ws, 2, is, -2, es, ps, [0, ws, es]];
  var Qa = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var th = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  function eh(t2, e2) {
    return er(t2, 1, qt(e2));
  }
  function rh(t2, e2) {
    return er(t2, 2, qt(e2));
  }
  var nh = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var ih = [3, 4, 5, 6, 7];
  var sh = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  var oh = class extends ii {
    constructor(t2) {
      super(t2);
    }
  };
  oh.prototype.h = xs([0, [0, ws, fs, -3, ws], [0, ih, ws, -1, ms, [0, ws, fs, is], ms, Za, ms, [0, 1, Za], ms, [0, ws], ms, [0, ws, fs, is]]]);
  var ah = class {
    constructor() {
      this.h = "undefined" != typeof AbortController;
    }
    async send(t2, e2, r2) {
      var n2 = !!t2.keepalive && (function(t3) {
        return t3 ? "string" == typeof t3 ? new TextEncoder().encode(t3).length : t3.byteLength : 0;
      })(t2.body) <= 61440, i2 = this.h && !n2 ? new AbortController() : void 0, s2 = i2 && t2.ea > 0 ? setTimeout(() => {
        i2.abort();
      }, t2.ea) : void 0;
      try {
        let s3 = await fetch(t2.url, { method: t2.Fa, headers: { ...t2.Ea }, ...t2.body && { body: t2.body }, ...t2.withCredentials && { credentials: "include" }, ...n2 && { keepalive: true }, signal: t2.ea && i2 ? i2.signal : null });
        s3.ok ? e2?.(await s3.text()) : r2?.(s3.status);
      } catch (t3) {
        if ("AbortError" === t3?.name) r2?.(408);
        else r2?.(0);
      } finally {
        clearTimeout(s2);
      }
    }
  };
  var hh = class extends ii {
    constructor(t2) {
      super(t2, 37);
    }
  };
  var uh = [-4, {}, Os, ws, Is];
  var ch = [0, fs, ws, 1, fs, -1, ws, 1, ws, 1, es];
  var lh = [0, ws, fs, -2];
  var dh = [0, fs, ws];
  var fh = [0, fs, ws];
  var ph = [0, us, -3];
  var mh = [0, ws, fs, -1, es, ss, -1, fs, -5, ps, [0, fs, -4], -1, us, [0, us, -3], ws];
  var gh = class extends ii {
    constructor(t2) {
      super(t2, 19);
    }
  };
  var vh = Ls([-19, {}, [0, ws, 1, [0, fs, -6, es, ss, fs, -1, es], 1, [0, fs, 1, fs, -5], fs, -1, [0, ws, fs, -8], [0, fs, -3], [0, fs, ws, fs, -2], [0, fs, -1, ws, fs, -1, ws, fs, -1, [0, ps, [0, fs, -1], us, fs, -5], [0, ws, us, ss, -2]], es, [0, fs, -3, es, ss, fs, -1], [0, ws, fs, -1], [0, fs, -9], [0, fs, -6, ws, fs, 1, fs, us, ws, -1, us, fs, -2, ws, fs, ws, fs, ss, -1], 1, [0, ws], 1, [0, fs, -4], 1, ch, [0, [1, 2, 3, 4, 5, 6], ms, ch, ms, dh, ms, fh, ms, [0, ws], ms, mh, ms, lh], dh, fh, mh, [0, [0, ws, fs, -1, es, ss, -1, fs, -4, ps, [0, fs, -4], -1, 1, ph], [0, ws, fs, -1, es, ss, -1, fs, -4, ph]], lh, [0, fs, [0, ss, -3, ws], ws, -2, [0, ss, -1], us], 4, [0, fs, ws, fs, -1, es, ws, fs, -1, ws, ss, -1]], ws, ps, [-37, {}, ts, fs, ps, [0, fs, -1], gs, 1, gs, [0, ls, -1, os, rs, -1], fs, [0, ss, fs, -1], us, ss, es, fs, -1, Ts, Fs, ts, gs, ws, os, es, -1, [0, ws, -1], fs, us, fs, as, fs, -1, Yi, 1, Yi, uh, us, [0, ws, [0, qi, ss, -2], [0, qi]], [0, ws, es]], ts, vs, fs, -1, ts, ws, -1, [0, us, -1, ws, us], [0, es, -1, fs], [0, ts, us, es], es, 1, _s, 1, uh]);
  var _h = class {
    constructor(t2) {
      this.i = [], this.u = new ah(), this.m = t2 ?? "", this.h = setInterval(() => {
        this.flush();
      }, 6e4);
    }
    close() {
      void 0 !== this.h && (clearInterval(this.h), this.h = void 0), this.flush();
    }
    flush(t2, e2) {
      if (this.error) e2?.("net-send-failed");
      else if (0 === this.i.length) t2?.();
      else {
        var r2 = this.i;
        this.i = [], r2 = (function(t3) {
          var e3 = new gh();
          return kr(e3 = er(e3, 2, qt(1786)), 3, t3);
        })(r2), r2 = vh(r2), this.u.send({ url: "https://odml.pa.googleapis.com/v1/log", Fa: "POST", ea: 1e4, body: r2, Ia: 2, Ea: { "Content-Type": "application/x-protobuf", "x-goog-api-key": this.m }, withCredentials: false }, () => {
          t2?.();
        }, (t3) => {
          this.error = Error(`Logging failed with HTTP error: ${t3}`), this.i = [], void 0 !== this.h && (clearInterval(this.h), this.h = void 0), e2?.("net-send-failed", t3);
        });
      }
    }
  };
  var yh = class {
    constructor() {
      this.X = this.T = this.V = this.R = this.U = this.S = this.P = 0;
    }
  };
  function Eh(t2, e2) {
    var r2 = new oh();
    r2 = Tr(r2, 0, 1, t2.A), r2 = Tr(r2, 0, 2, e2), e2 = er(e2 = new hh(), 6, ht(r2 = r2.h(), false)), (t2 = t2.l).error || t2.i.push(e2);
  }
  function wh(t2, e2) {
    var r2 = { P: e2.P - t2.m.P, S: e2.S - t2.m.S, U: e2.U - t2.m.U, R: e2.R - t2.m.R, V: e2.V - t2.m.V, T: e2.T, X: e2.X }, n2 = rh(eh(new nh(), t2.D), 1);
    r2 = Ah(t2, r2), Eh(t2, n2 = br(n2, 4, ih, r2)), t2.m = e2;
  }
  function Ah(t2, e2) {
    var r2 = new Ja();
    return t2 = Nr(t2 = Cr(t2 = er(r2, 1, qt(t2.F)), 7, e2.R), 5, e2.T), t2 = Nr(t2, 6, e2.X), e2.U > 0 && Nr(t2, 4, e2.V / e2.U), 0 !== e2.P && (r2 = Cr(r2 = Ya(3), 2, e2.P), Lr(t2, 8, qa, r2)), 0 !== e2.S && (e2 = Cr(r2 = Ya(4), 2, e2.S), Lr(t2, 8, qa, e2)), t2;
  }
  var Th = class {
    constructor(t2, e2, r2) {
      this.o = performance.now(), this.u = performance.now(), this.i = /* @__PURE__ */ new Map(), this.v = 0, this.h = new yh(), this.m = new yh(), this.l = new _h(r2), this.D = (function(t3) {
        switch (t3) {
          case "AudioClassifier":
            return 4;
          case "AudioEmbedder":
            return 5;
          case "TextClassifier":
            return 6;
          case "TextEmbedder":
            return 7;
          case "GestureRecognizer":
            return 8;
          case "HandDetector":
            return 9;
          case "HandLandmarker":
            return 10;
          case "ImageClassifier":
            return 11;
          case "ImageEmbedder":
            return 12;
          case "ImageSegmenter":
            return 13;
          case "ObjectDetector":
            return 14;
          case "FaceDetector":
            return 15;
          case "FaceLandmarker":
            return 16;
          case "InteractiveSegmenter":
            return 18;
          case "HolisticLandmarker":
            return 20;
          case "LlmInference":
            return 21;
          case "LanguageDetector":
            return 22;
          case "PoseLandmarker":
            return 23;
          case "UniversalEmbedder":
            return 28;
          case "SemanticRetriever":
            return 29;
          case "DecisionMaker":
            return 30;
          case "TextSummarizer":
            return 26;
          case "TextProofreader":
            return 27;
          case "AudioTranscriber":
            return 31;
          case "TextToSpeech":
            return 32;
          case "AudioDictation":
            return 33;
          default:
            return 0;
        }
      })(t2), this.F = (function(t3) {
        switch (t3) {
          case "IMAGE":
            return 11;
          case "VIDEO":
            return 12;
          case "LIVE_STREAM":
            return 13;
          case "AUDIO_CLIPS":
            return 14;
          case "AUDIO_STREAM":
            return 15;
          default:
            return 10;
        }
      })(e2), t2 = new sh(), "undefined" == typeof navigator ? e2 = 0 : (e2 = navigator.userAgent, e2 = /Android/i.test(e2) ? 1 : /iPhone|iPad|iPod/i.test(e2) ? 2 : /Windows/i.test(e2) ? 5 : /Macintosh/i.test(e2) ? 4 : /Linux/i.test(e2) ? 3 : 0), t2 = er(t2, 1, qt(e2)), t2 = er(t2, 2, le("")), t2 = er(t2, 3, le("")), t2 = er(t2, 4, le("1.4.0")), t2 = er(t2, 5, le("")), this.A = er(t2, 6, qt((function() {
        var t3 = globalThis.__HOST_ENVIRONMENT__;
        if ("string" == typeof t3) switch (t3) {
          case "ANDROID":
            return 1;
          case "IOS":
            return 2;
          case "PYTHON":
            return 3;
          case "WEB":
            break;
          case "FLUTTER":
            return 5;
          case "FLUTTER_WEB":
            return 6;
          default:
            return 0;
        }
        return 4;
      })()));
    }
    pa() {
      var t2 = new th();
      t2 = Nr(t2 = er(t2, 1, qt(this.F)), 3, performance.now() - this.o), Eh(this, t2 = br(rh(eh(new nh(), this.D), 0), 3, ih, t2)), this.u = performance.now();
    }
    qa(t2) {
      var e2 = this.i.get(t2);
      if (void 0 !== e2 && (this.i.delete(t2), t2 = performance.now() - e2, ++this.h.U, this.h.V += t2, this.h.T = Math.max(this.h.T, t2), this.v = Math.max(this.v, t2), performance.now() > this.u + 3e4)) {
        for (let [r2, n2] of this.i.entries()) t2 = r2, n2 < e2 && (this.h.R++, this.i.delete(t2));
        e2 = { ...this.h, X: performance.now() - this.u }, this.h.T = 0, this.u = performance.now(), wh(this, e2);
      }
    }
    oa() {
      var t2 = { ...this.h, R: this.h.R + this.i.size, T: this.v, X: performance.now() - this.o };
      wh(this, t2);
      var e2 = new Qa();
      e2 = Tr(e2, 0, 2, t2 = Ah(this, t2)), Eh(this, e2 = br(t2 = rh(eh(new nh(), this.D), 2), 5, ih, e2));
    }
    close() {
      var t2 = this.l;
      "function" == typeof t2.close ? t2.close() : t2.flush();
    }
  };
  function bh() {
    try {
      let t2 = globalThis.navigator?.crossOriginStorage;
      if (t2 && "function" == typeof t2.getFileHandle) return t2;
    } catch {
    }
  }
  function kh(t2) {
    if ("object" == typeof t2 && null !== t2 && "name" in t2 && "string" == typeof (t2 = t2.name)) return t2;
  }
  function Sh(t2) {
    if (t2.buffer instanceof ArrayBuffer && 0 === t2.byteOffset && t2.byteLength === t2.buffer.byteLength) return t2.buffer;
    var e2 = new Uint8Array(t2.byteLength);
    return e2.set(t2), e2.buffer;
  }
  async function Lh(t2) {
    var e2 = await fetch(t2);
    if (!e2.ok) throw Error(`Failed to fetch Wasm binary: ${t2} (${e2.status})`);
    return new Uint8Array(await e2.arrayBuffer());
  }
  async function xh(t2, e2, r2, n2, i2) {
    if (t2 = await (async function(t3, e3, r3, n3) {
      try {
        var i3 = await t3.getFileHandle({ algorithm: "SHA-256", value: r3 }, "same-site" === n3 ? { create: true } : Array.isArray(n3) ? { create: true, origins: [...n3] } : { create: true, origins: n3 });
      } catch (n4) {
        if ("TypeError" === (t3 = kh(n4)) || "SyntaxError" === t3) throw n4;
        return void ("QuotaExceededError" !== t3 && console.warn(`Cross-Origin Storage write could not start for ${e3} (sha256: ${r3}); continuing without verification:`, n4));
      }
      if (i3 && "function" == typeof i3.createWritable) try {
        return await i3.createWritable();
      } catch (t4) {
        "QuotaExceededError" !== kh(t4) && console.warn(`Cross-Origin Storage write could not start for ${e3} (sha256: ${r3}); continuing without verification:`, t4);
      }
    })(t2, e2, r2, n2)) {
      n2 = false;
      try {
        await t2.write(Sh(i2)), n2 = true, await t2.close();
      } catch (s2) {
        if (n2 || "function" != typeof t2.abort || await t2.abort(s2).catch(() => {
        }), "DataError" === (i2 = kh(s2))) throw Error(`SHA-256 mismatch for ${e2}: downloaded bytes did not match expected hash ${r2}.`);
        "QuotaExceededError" !== i2 && console.warn(`Cross-Origin Storage write failed for ${e2} (sha256: ${r2}); continuing without verification:`, s2);
      }
    }
  }
  async function Fh(t2, e2, r2) {
    e2 = e2.toLowerCase();
    var n2 = bh();
    if (!n2) return Lh(t2);
    var i2 = await (async function(t3, e3) {
      try {
        var r3 = await t3.getFileHandle({ algorithm: "SHA-256", value: e3 });
      } catch (r4) {
        if ("NotFoundError" === (t3 = kh(r4))) return { status: "miss" };
        if ("TypeError" === t3 || "SyntaxError" === t3) throw r4;
        return "SecurityError" === t3 || "NotAllowedError" === t3 || console.warn(`Cross-Origin Storage lookup failed for sha256 ${e3}; falling back to network:`, r4), { status: "unavailable" };
      }
      if (!r3 || "function" != typeof r3.getFile) return { status: "unavailable" };
      try {
        return { status: "hit", file: await r3.getFile() };
      } catch (r4) {
        return "NotFoundError" === (t3 = kh(r4)) ? { status: "miss" } : ("SecurityError" === t3 || "NotAllowedError" === t3 || console.warn(`Cross-Origin Storage lookup failed for sha256 ${e3}; falling back to network:`, r4), { status: "unavailable" });
      }
    })(n2, e2);
    return "unavailable" === i2.status ? Lh(t2) : "hit" === i2.status ? new Uint8Array(await i2.file.arrayBuffer()) : (i2 = await Lh(t2), await xh(n2, t2, e2, r2, i2), i2);
  }
  function Ih() {
    var t2 = navigator;
    return "undefined" != typeof OffscreenCanvas && (!(function(t3 = navigator) {
      return (t3 = t3.userAgent).includes("Safari") && !t3.includes("Chrome");
    })(t2) || !!((t2 = t2.userAgent.match(/Version\/([\d]+).*Safari/)) && t2.length >= 1 && Number(t2[1]) >= 17));
  }
  async function Rh(t2) {
    if ("function" != typeof importScripts) {
      let e2 = document.createElement("script");
      return e2.src = t2.toString(), e2.crossOrigin = "anonymous", new Promise((t3, r2) => {
        e2.addEventListener("load", () => {
          t3();
        }, false), e2.addEventListener("error", (t4) => {
          r2(t4);
        }, false), document.body.appendChild(e2);
      });
    }
    try {
      importScripts(t2.toString());
    } catch (e2) {
      if (!(e2 instanceof TypeError)) throw e2;
      {
        let e3 = self.import;
        e3 ? await e3(t2.toString()) : await import(t2.toString());
      }
    }
  }
  function Ch(t2) {
    return void 0 !== t2.videoWidth ? [t2.videoWidth, t2.videoHeight] : void 0 !== t2.naturalWidth ? [t2.naturalWidth, t2.naturalHeight] : void 0 !== t2.displayWidth ? [t2.displayWidth, t2.displayHeight] : [t2.width, t2.height];
  }
  function Nh(t2, e2, r2) {
    t2.u || console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target"), r2(e2 = t2.j.stringToNewUTF8(e2)), t2.j._free(e2);
  }
  function Oh(t2, e2, r2) {
    if (!t2.j.canvas) throw Error("No OpenGL canvas configured.");
    if (r2 ? t2.j._bindTextureToStream(r2) : t2.j._bindTextureToCanvas(), !(r2 = t2.j.canvas.getContext("webgl2") || t2.j.canvas.getContext("webgl"))) throw Error("Failed to obtain WebGL context from the provided canvas. `getContext()` should only be invoked with `webgl` or `webgl2`.");
    t2.j.gpuOriginForWebTexturesIsBottomLeft && r2.pixelStorei(r2.UNPACK_FLIP_Y_WEBGL, true), r2.texImage2D(r2.TEXTURE_2D, 0, r2.RGBA, r2.RGBA, r2.UNSIGNED_BYTE, e2), t2.j.gpuOriginForWebTexturesIsBottomLeft && r2.pixelStorei(r2.UNPACK_FLIP_Y_WEBGL, false);
    var [n2, i2] = Ch(e2);
    return !t2.m || n2 === t2.j.canvas.width && i2 === t2.j.canvas.height || (t2.j.canvas.width = n2, t2.j.canvas.height = i2), [n2, i2];
  }
  function Dh(t2, e2, r2) {
    t2.u || console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target");
    var n2 = new Uint32Array(e2.length);
    for (let r3 = 0; r3 < e2.length; r3++) n2[r3] = t2.j.stringToNewUTF8(e2[r3]);
    e2 = t2.j._malloc(4 * n2.length), t2.j.HEAPU32.set(n2, e2 >> 2), r2(e2);
    for (let e3 of n2) t2.j._free(e3);
    t2.j._free(e2);
  }
  function $h(t2, e2, r2) {
    t2.j.simpleListeners = t2.j.simpleListeners || {}, t2.j.simpleListeners[e2] = r2;
  }
  function Mh(t2, e2, r2) {
    var n2 = [];
    t2.j.simpleListeners = t2.j.simpleListeners || {}, t2.j.simpleListeners[e2] = (t3, e3, i2) => {
      e3 ? (r2(n2, i2), n2 = []) : n2.push(t3);
    };
  }
  var Ph = class {
    constructor(t2, e2) {
      this.m = true, this.j = t2, this.h = null, this.i = 0, this.u = "function" == typeof this.j._addIntToInputStream, void 0 !== e2 ? this.j.canvas = e2 : Ih() ? this.j.canvas = new OffscreenCanvas(1, 1) : (console.warn("OffscreenCanvas not supported and GraphRunner constructor glCanvas parameter is undefined. Creating backup canvas."), this.j.canvas = document.createElement("canvas"));
    }
    async initializeGraph(t2) {
      var e2 = await (await fetch(t2)).arrayBuffer();
      t2 = !(t2.endsWith(".pbtxt") || t2.endsWith(".textproto")), this.setGraph(new Uint8Array(e2), t2);
    }
    setGraphFromString(t2) {
      this.setGraph(new TextEncoder().encode(t2), false);
    }
    setGraph(t2, e2) {
      var r2 = t2.length, n2 = this.j._malloc(r2);
      this.j.HEAPU8.set(t2, n2), e2 ? this.j._changeBinaryGraph(r2, n2) : this.j._changeTextGraph(r2, n2), this.j._free(n2);
    }
    configureAudio(t2, e2, r2, n2, i2) {
      this.j._configureAudio || console.warn('Attempting to use configureAudio without support for input audio. Is build dep ":gl_graph_runner_audio" missing?'), Nh(this, n2 || "input_audio", (n3) => {
        Nh(this, i2 = i2 || "audio_header", (i3) => {
          this.j._configureAudio(n3, i3, t2, e2 ?? 0, r2);
        });
      });
    }
    setAutoResizeCanvas(t2) {
      this.m = t2;
    }
    setAutoRenderToScreen(t2) {
      this.j._setAutoRenderToScreen(t2);
    }
    setGpuBufferVerticalFlip(t2) {
      this.j.gpuOriginForWebTexturesIsBottomLeft = t2;
    }
    da(t2) {
      $h(this, "__graph_config__", (e2) => {
        t2(e2);
      }), Nh(this, "__graph_config__", (t3) => {
        this.j._getGraphConfig(t3, void 0);
      }), delete this.j.simpleListeners.__graph_config__;
    }
    attachErrorListener(t2) {
      this.j.errorListener = t2;
    }
    attachEmptyPacketListener(t2, e2) {
      this.j.emptyPacketListeners = this.j.emptyPacketListeners || {}, this.j.emptyPacketListeners[t2] = e2;
    }
    addAudioToStream(t2, e2, r2) {
      this.addAudioToStreamWithShape(t2, 0, 0, e2, r2);
    }
    addAudioToStreamWithShape(t2, e2, r2, n2, i2) {
      var s2 = 4 * t2.length;
      this.i !== s2 && (this.h && this.j._free(this.h), this.h = this.j._malloc(s2), this.i = s2), this.j.HEAPF32.set(t2, this.h / 4), Nh(this, n2, (t3) => {
        this.j._addAudioToInputStream(this.h, e2, r2, t3, i2);
      });
    }
    addGpuBufferToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        var [n2, i2] = Oh(this, t2, e3);
        this.j._addBoundTextureToStream(e3, n2, i2, r2);
      });
    }
    addBoolToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        this.j._addBoolToInputStream(t2, e3, r2);
      });
    }
    addDoubleToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        this.j._addDoubleToInputStream(t2, e3, r2);
      });
    }
    addFloatToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        this.j._addFloatToInputStream(t2, e3, r2);
      });
    }
    addIntToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        this.j._addIntToInputStream(t2, e3, r2);
      });
    }
    addUintToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        this.j._addUintToInputStream(t2, e3, r2);
      });
    }
    addStringToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        Nh(this, t2, (t3) => {
          this.j._addStringToInputStream(t3, e3, r2);
        });
      });
    }
    addStringRecordToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        Dh(this, Object.keys(t2), (n2) => {
          Dh(this, Object.values(t2), (i2) => {
            this.j._addFlatHashMapToInputStream(n2, i2, Object.keys(t2).length, e3, r2);
          });
        });
      });
    }
    addProtoToStream(t2, e2, r2, n2) {
      Nh(this, r2, (r3) => {
        Nh(this, e2, (e3) => {
          var i2 = this.j._malloc(t2.length);
          this.j.HEAPU8.set(t2, i2), this.j._addProtoToInputStream(i2, t2.length, e3, r3, n2), this.j._free(i2);
        });
      });
    }
    addEmptyPacketToStream(t2, e2) {
      Nh(this, t2, (t3) => {
        this.j._addEmptyPacketToInputStream(t3, e2);
      });
    }
    addBoolVectorToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        var n2 = this.j._allocateBoolVector(t2.length);
        if (!n2) throw Error("Unable to allocate new bool vector on heap.");
        for (let e4 of t2) this.j._addBoolVectorEntry(n2, e4);
        this.j._addBoolVectorToInputStream(n2, e3, r2);
      });
    }
    addDoubleVectorToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        var n2 = this.j._allocateDoubleVector(t2.length);
        if (!n2) throw Error("Unable to allocate new double vector on heap.");
        for (let e4 of t2) this.j._addDoubleVectorEntry(n2, e4);
        this.j._addDoubleVectorToInputStream(n2, e3, r2);
      });
    }
    addFloatVectorToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        var n2 = this.j._allocateFloatVector(t2.length);
        if (!n2) throw Error("Unable to allocate new float vector on heap.");
        for (let e4 of t2) this.j._addFloatVectorEntry(n2, e4);
        this.j._addFloatVectorToInputStream(n2, e3, r2);
      });
    }
    addIntVectorToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        var n2 = this.j._allocateIntVector(t2.length);
        if (!n2) throw Error("Unable to allocate new int vector on heap.");
        for (let e4 of t2) this.j._addIntVectorEntry(n2, e4);
        this.j._addIntVectorToInputStream(n2, e3, r2);
      });
    }
    addUintVectorToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        var n2 = this.j._allocateUintVector(t2.length);
        if (!n2) throw Error("Unable to allocate new unsigned int vector on heap.");
        for (let e4 of t2) this.j._addUintVectorEntry(n2, e4);
        this.j._addUintVectorToInputStream(n2, e3, r2);
      });
    }
    addStringVectorToStream(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        var n2 = this.j._allocateStringVector(t2.length);
        if (!n2) throw Error("Unable to allocate new string vector on heap.");
        for (let e4 of t2) Nh(this, e4, (t3) => {
          this.j._addStringVectorEntry(n2, t3);
        });
        this.j._addStringVectorToInputStream(n2, e3, r2);
      });
    }
    addBoolToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        this.j._addBoolToInputSidePacket(t2, e3);
      });
    }
    addDoubleToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        this.j._addDoubleToInputSidePacket(t2, e3);
      });
    }
    addFloatToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        this.j._addFloatToInputSidePacket(t2, e3);
      });
    }
    addIntToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        this.j._addIntToInputSidePacket(t2, e3);
      });
    }
    addUintToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        this.j._addUintToInputSidePacket(t2, e3);
      });
    }
    addStringToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        Nh(this, t2, (t3) => {
          this.j._addStringToInputSidePacket(t3, e3);
        });
      });
    }
    addProtoToInputSidePacket(t2, e2, r2) {
      Nh(this, r2, (r3) => {
        Nh(this, e2, (e3) => {
          var n2 = this.j._malloc(t2.length);
          this.j.HEAPU8.set(t2, n2), this.j._addProtoToInputSidePacket(n2, t2.length, e3, r3), this.j._free(n2);
        });
      });
    }
    addBoolVectorToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        var r2 = this.j._allocateBoolVector(t2.length);
        if (!r2) throw Error("Unable to allocate new bool vector on heap.");
        for (let e4 of t2) this.j._addBoolVectorEntry(r2, e4);
        this.j._addBoolVectorToInputSidePacket(r2, e3);
      });
    }
    addDoubleVectorToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        var r2 = this.j._allocateDoubleVector(t2.length);
        if (!r2) throw Error("Unable to allocate new double vector on heap.");
        for (let e4 of t2) this.j._addDoubleVectorEntry(r2, e4);
        this.j._addDoubleVectorToInputSidePacket(r2, e3);
      });
    }
    addFloatVectorToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        var r2 = this.j._allocateFloatVector(t2.length);
        if (!r2) throw Error("Unable to allocate new float vector on heap.");
        for (let e4 of t2) this.j._addFloatVectorEntry(r2, e4);
        this.j._addFloatVectorToInputSidePacket(r2, e3);
      });
    }
    addIntVectorToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        var r2 = this.j._allocateIntVector(t2.length);
        if (!r2) throw Error("Unable to allocate new int vector on heap.");
        for (let e4 of t2) this.j._addIntVectorEntry(r2, e4);
        this.j._addIntVectorToInputSidePacket(r2, e3);
      });
    }
    addUintVectorToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        var r2 = this.j._allocateUintVector(t2.length);
        if (!r2) throw Error("Unable to allocate new unsigned int vector on heap.");
        for (let e4 of t2) this.j._addUintVectorEntry(r2, e4);
        this.j._addUintVectorToInputSidePacket(r2, e3);
      });
    }
    addStringVectorToInputSidePacket(t2, e2) {
      Nh(this, e2, (e3) => {
        var r2 = this.j._allocateStringVector(t2.length);
        if (!r2) throw Error("Unable to allocate new string vector on heap.");
        for (let e4 of t2) Nh(this, e4, (t3) => {
          this.j._addStringVectorEntry(r2, t3);
        });
        this.j._addStringVectorToInputSidePacket(r2, e3);
      });
    }
    attachBoolListener(t2, e2) {
      $h(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachBoolListener(t3);
      });
    }
    attachBoolVectorListener(t2, e2) {
      Mh(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachBoolVectorListener(t3);
      });
    }
    attachIntListener(t2, e2) {
      $h(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachIntListener(t3);
      });
    }
    attachIntVectorListener(t2, e2) {
      Mh(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachIntVectorListener(t3);
      });
    }
    attachUintListener(t2, e2) {
      $h(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachUintListener(t3);
      });
    }
    attachUintVectorListener(t2, e2) {
      Mh(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachUintVectorListener(t3);
      });
    }
    attachDoubleListener(t2, e2) {
      $h(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachDoubleListener(t3);
      });
    }
    attachDoubleVectorListener(t2, e2) {
      Mh(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachDoubleVectorListener(t3);
      });
    }
    attachFloatListener(t2, e2) {
      $h(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachFloatListener(t3);
      });
    }
    attachFloatVectorListener(t2, e2) {
      Mh(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachFloatVectorListener(t3);
      });
    }
    attachStringListener(t2, e2) {
      $h(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachStringListener(t3);
      });
    }
    attachStringVectorListener(t2, e2) {
      Mh(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachStringVectorListener(t3);
      });
    }
    attachProtoListener(t2, e2, r2) {
      $h(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachProtoListener(t3, r2 || false);
      });
    }
    attachProtoVectorListener(t2, e2, r2) {
      Mh(this, t2, e2), Nh(this, t2, (t3) => {
        this.j._attachProtoVectorListener(t3, r2 || false);
      });
    }
    attachAudioListener(t2, e2, r2) {
      this.j._attachAudioListener || console.warn('Attempting to use attachAudioListener without support for output audio. Is build dep ":gl_graph_runner_audio_out" missing?'), $h(this, t2, (t3, r3) => {
        t3 = new Float32Array(t3.buffer, t3.byteOffset, t3.length / 4), e2(t3, r3);
      }), Nh(this, t2, (t3) => {
        this.j._attachAudioListener(t3, r2 || false);
      });
    }
    finishProcessing() {
      this.j._waitUntilIdle();
    }
    closeGraph() {
      this.j._closeGraph(), this.j.simpleListeners = void 0, this.j.emptyPacketListeners = void 0;
    }
  };
  var Bh = async (t2, e2, r2, n2, i2) => {
    if (e2 && await Rh(e2), !self.ModuleFactory) throw Error("ModuleFactory not set.");
    var s2, o2 = false, a2 = false;
    try {
      let t3 = self.ModuleFactory.wasmHash;
      if (r2 && (await Rh(r2), !self.ModuleFactory)) throw Error("ModuleFactory not set.");
      let n3 = self.ModuleFactory;
      var h2 = self.Module;
      if (a2 = true, self.ModuleFactory = void 0, o2 = true, i2 && void 0 !== i2.crossOriginStorage && false !== i2.crossOriginStorage && !i2.instantiateWasm && !h2?.instantiateWasm) {
        let r3 = i2, n4 = "function" == typeof r3.locateFile ? (t4) => r3.locateFile(t4) : void 0;
        (s2 = await (async function(t4) {
          var e3 = false === t4.scope ? void 0 : t4.scope;
          if (void 0 !== e3 && bh()) {
            if (t4.wasmHash) {
              var r4 = (function(t5, e4) {
                var r5 = t5?.split(/[?#]/)[0], n6 = r5?.slice(r5.lastIndexOf("/") + 1), i4 = n6 && /\.m?js$/.test(n6) ? n6.replace(/\.m?js$/, ".wasm") : "module.wasm";
                return e4 ? e4(i4) : t5 && void 0 !== r5 ? (t5 = t5.slice(r5.length), n6 && /\.m?js$/.test(n6) ? `${r5.replace(/\.m?js$/, ".wasm")}${t5}` : `${r5.slice(0, r5.lastIndexOf("/") + 1)}${i4}${t5}`) : i4;
              })(t4.Ha, t4.locateFile);
              t4 = await Fh(r4, t4.wasmHash, e3);
              var n5, i3 = await WebAssembly.compile(Sh(t4)), s3 = false;
              return (t4 = new Promise((t5, e4) => {
                n5 = e4;
              })).catch(() => {
              }), { instantiateWasm: (t5, e4) => {
                var r5 = i3;
                return s3 || !r5 || (async () => {
                  try {
                    let n6 = await WebAssembly.instantiate(r5, t5);
                    s3 || e4(n6, r5);
                  } catch (t6) {
                    s3 || n5?.(t6);
                  } finally {
                    i3 = n5 = void 0;
                  }
                })(), {};
              }, za: t4, cancel() {
                s3 = true, i3 = n5 = void 0;
              } };
            }
            console.warn("crossOriginStorage is enabled for Wasm fileset, but the Wasm loader script does not carry an embedded wasmHash. Loading Wasm without Cross-Origin Storage.");
          }
        })({ scope: i2.crossOriginStorage, wasmHash: t3, Ha: e2?.toString(), locateFile: n4 })) && (i2 = { ...r3, ...n4 ? { locateFile: n4 } : {}, instantiateWasm: s2.instantiateWasm });
      }
      h2 && i2 && (h2.locateFile = i2.locateFile, i2.mainScriptUrlOrBlob && (h2.mainScriptUrlOrBlob = i2.mainScriptUrlOrBlob), i2.instantiateWasm && (h2.instantiateWasm = i2.instantiateWasm));
      let c2 = n3(h2 ?? i2);
      var u2 = s2 ? await Promise.race([c2, s2.za]) : await c2;
    } finally {
      s2?.cancel(), o2 || (self.ModuleFactory = void 0), (!a2 || void 0 !== h2 && self.Module === h2) && (self.Module = void 0);
    }
    return new t2(u2, n2);
  };
  function Uh(t2) {
    return class extends t2 {
      get ia() {
        return this.j;
      }
      Aa() {
        if ("function" == typeof this.ia._mediapipeLoggerGetEncodedApiKey) {
          let t3 = this.ia._mediapipeLoggerGetEncodedApiKey();
          return this.ia._decodeBase64(t3);
        }
      }
    };
  }
  function jh(t2) {
    return class extends t2 {
      Da() {
        this.j._registerModelResourcesGraphService();
      }
    };
  }
  var Gh = Uh(jh(Ph));
  var Hh = class extends Gh {
  };
  async function Vh(t2, e2, r2, n2) {
    return (function(t3, e3) {
      e3 = e3.runningMode ?? "";
      var r3 = t3.h.Aa();
      t3.m = new Th(t3.D(), e3, r3);
    })(t2 = await Bh(t2, r2.wasmLoaderPath, r2.assetLoaderPath, e2, { locateFile: (t3) => t3.endsWith(".wasm") ? r2.wasmBinaryPath.toString() : r2.assetBinaryPath && t3.endsWith(".data") ? r2.assetBinaryPath.toString() : t3, ...void 0 !== r2.crossOriginStorage ? { crossOriginStorage: r2.crossOriginStorage } : {} }), n2), await t2.C(n2), t2;
  }
  async function Wh(t2, e2, r2, n2) {
    return Vh(t2, e2, r2, n2);
  }
  function Kh(t2, e2, r2) {
    try {
      t2.h.j.FS_unlink(`/${r2}`);
    } catch {
    }
    t2.h.j.FS_createDataFile("/", r2, e2, true, false, true), Xh(t2, `/${r2}`);
  }
  function Xh(t2, e2) {
    var r2 = yr(t2.baseOptions, Go, 1) || new Go();
    "string" == typeof e2 ? (er(r2, 2, le(e2)), er(r2, 1)) : e2 instanceof Uint8Array && (er(r2, 1, ht(e2, false)), er(r2, 2)), Tr(t2.baseOptions, 0, 1, r2);
  }
  function zh(t2) {
    try {
      let e2 = t2.J.length;
      if (1 === e2) throw Error(t2.J[0].message);
      if (e2 > 1) throw Error("Encountered multiple errors: " + t2.J.map((t3) => t3.message).join(", "));
    } finally {
      t2.J = [];
    }
  }
  function Yh(t2, e2) {
    t2.I = Math.max(t2.I, e2);
  }
  function qh(t2, e2) {
    t2.F = new no(), Dr(t2.F, 2, "PassThroughCalculator"), eo(t2.F, "free_memory"), ro(t2.F, "free_memory_unused_out"), ho(e2, "free_memory"), ao(e2, t2.F);
  }
  function Jh(t2, e2) {
    eo(t2.F, e2), ro(t2.F, e2 + "_unused_out");
  }
  function Zh(t2) {
    t2.h.addBoolToStream(true, "free_memory", t2.I);
  }
  var Qh = class {
    constructor(t2) {
      this.h = t2, this.J = [], this.I = 0, this.h.setAutoRenderToScreen(false);
    }
    u(t2, e2 = true, r2 = false, n2 = false) {
      if (e2) {
        let e3 = t2.baseOptions || {};
        if (t2.baseOptions?.modelAssetBuffer && t2.baseOptions?.modelAssetPath) throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer");
        if (!(yr(this.baseOptions, Go, 1)?.h() || yr(this.baseOptions, Go, 1)?.m() || t2.baseOptions?.modelAssetBuffer || t2.baseOptions?.modelAssetPath)) throw Error("Either baseOptions.modelAssetPath or baseOptions.modelAssetBuffer must be set");
        !(function(t3, e4, r3 = false) {
          var n3 = yr(t3.baseOptions, Uo, 3);
          if (!n3) {
            var i3 = n3 = new Uo(), s2 = new zs();
            br(i3, 4, jo, s2);
          }
          "delegate" in e4 && ("GPU" === e4.delegate ? (e4 = n3, i3 = new js(), br(e4, 2, jo, i3)) : (e4 = n3, i3 = new zs(), br(e4, 4, jo, i3))), r3 && (r3 = n3.m(), e4 = n3.h() || true === r3?.h(), r3 = new Ws(), e4 ? Tr(r3, 0, 9, e4 = new Vs()) : Tr(r3, 0, 8, e4 = new Hs()), br(n3, 6, jo, r3)), Tr(t3.baseOptions, 0, 3, n3);
        })(this, e3, n2);
        let i2 = r2 ? "model.litertlm" : "model.dat";
        if (e3.modelAssetPath) return fetch(e3.modelAssetPath.toString()).then((t3) => {
          if (t3.ok) return t3.arrayBuffer();
          throw Error(`Failed to fetch model: ${e3.modelAssetPath} (${t3.status})`);
        }).then((t3) => {
          Kh(this, new Uint8Array(t3), i2), this.v(), this.L();
        });
        if (e3.modelAssetBuffer instanceof Uint8Array) r2 ? Kh(this, e3.modelAssetBuffer, i2) : Xh(this, e3.modelAssetBuffer);
        else if (e3.modelAssetBuffer) return (async function(t3) {
          for (var e4 = [], r3 = 0; ; ) {
            let { done: n3, value: i3 } = await t3.read();
            if (n3) break;
            e4.push(i3), r3 += i3.length;
          }
          if (0 === e4.length) return new Uint8Array(0);
          if (1 === e4.length) return e4[0];
          t3 = new Uint8Array(r3), r3 = 0;
          for (let n3 of e4) t3.set(n3, r3), r3 += n3.length;
          return t3;
        })(e3.modelAssetBuffer).then((t3) => {
          r2 ? Kh(this, t3, i2) : Xh(this, t3), this.v(), this.L();
        });
      }
      return this.v(), this.L(), Promise.resolve();
    }
    L() {
    }
    da() {
      var t2;
      if (this.h.da((e2) => {
        t2 = fo(e2);
      }), !t2) throw Error("Failed to retrieve CalculatorGraphConfig");
      return t2;
    }
    setGraph(t2, e2) {
      this.h.attachErrorListener((t3, e3) => {
        this.J.push(Error(e3));
      }), this.h.Da(), this.h.setGraph(t2, e2), this.m?.pa(), this.F = void 0, this.I = 0, zh(this);
    }
    finishProcessing(t2) {
      this.h.finishProcessing(), zh(this), this.m && void 0 !== t2 && this.m.qa(t2);
    }
    close() {
      this.F = void 0, this.m?.oa(), this.m?.close(), this.h.closeGraph();
    }
  };
  function tu(t2, e2) {
    if (!t2) throw Error(`Unable to obtain required WebGL resource: ${e2}`);
    return t2;
  }
  Qh.prototype.close = Qh.prototype.close;
  var eu = class {
    constructor(t2, e2, r2, n2) {
      this.h = t2, this.i = e2, this.u = r2, this.m = n2;
    }
    bind() {
      this.h.bindVertexArray(this.i);
    }
    close() {
      this.h.deleteVertexArray(this.i), this.h.deleteBuffer(this.u), this.h.deleteBuffer(this.m);
    }
  };
  function ru(t2, e2, r2) {
    var n2 = t2.h;
    if (r2 = tu(n2.createShader(r2), "Failed to create WebGL shader"), n2.shaderSource(r2, e2), n2.compileShader(r2), !n2.getShaderParameter(r2, n2.COMPILE_STATUS)) throw Error(`Could not compile WebGL shader: ${n2.getShaderInfoLog(r2)}`);
    return n2.attachShader(t2.i, r2), r2;
  }
  function nu(t2, e2) {
    var r2 = t2.h, n2 = tu(r2.createVertexArray(), "Failed to create vertex array");
    r2.bindVertexArray(n2);
    var i2 = tu(r2.createBuffer(), "Failed to create buffer");
    r2.bindBuffer(r2.ARRAY_BUFFER, i2), r2.enableVertexAttribArray(t2.G), r2.vertexAttribPointer(t2.G, 2, r2.FLOAT, false, 0, 0), r2.bufferData(r2.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), r2.STATIC_DRAW);
    var s2 = tu(r2.createBuffer(), "Failed to create buffer");
    return r2.bindBuffer(r2.ARRAY_BUFFER, s2), r2.enableVertexAttribArray(t2.J), r2.vertexAttribPointer(t2.J, 2, r2.FLOAT, false, 0, 0), r2.bufferData(r2.ARRAY_BUFFER, new Float32Array(e2 ? [0, 1, 0, 0, 1, 0, 1, 1] : [0, 0, 0, 1, 1, 1, 1, 0]), r2.STATIC_DRAW), r2.bindBuffer(r2.ARRAY_BUFFER, null), r2.bindVertexArray(null), new eu(r2, n2, i2, s2);
  }
  function iu(t2, e2) {
    if (t2.h) {
      if (e2 !== t2.h) throw Error("Cannot change GL context once initialized");
    } else t2.h = e2;
  }
  function su(t2, e2, r2, n2) {
    return iu(t2, e2), t2.i || (t2.u(), t2.I()), r2 ? (t2.l || (t2.l = nu(t2, true)), r2 = t2.l) : (t2.F || (t2.F = nu(t2, false)), r2 = t2.F), e2.useProgram(t2.i), r2.bind(), t2.m(), t2 = n2(), r2.h.bindVertexArray(null), t2;
  }
  function ou(t2, e2, r2) {
    return iu(t2, e2), t2 = tu(e2.createTexture(), "Failed to create texture"), e2.bindTexture(e2.TEXTURE_2D, t2), e2.texParameteri(e2.TEXTURE_2D, e2.TEXTURE_WRAP_S, e2.CLAMP_TO_EDGE), e2.texParameteri(e2.TEXTURE_2D, e2.TEXTURE_WRAP_T, e2.CLAMP_TO_EDGE), e2.texParameteri(e2.TEXTURE_2D, e2.TEXTURE_MIN_FILTER, r2 ?? e2.LINEAR), e2.texParameteri(e2.TEXTURE_2D, e2.TEXTURE_MAG_FILTER, r2 ?? e2.LINEAR), e2.bindTexture(e2.TEXTURE_2D, null), t2;
  }
  function au(t2, e2, r2) {
    iu(t2, e2), t2.D || (t2.D = tu(e2.createFramebuffer(), "Failed to create framebuffe.")), e2.bindFramebuffer(e2.FRAMEBUFFER, t2.D), e2.framebufferTexture2D(e2.FRAMEBUFFER, e2.COLOR_ATTACHMENT0, e2.TEXTURE_2D, r2, 0);
  }
  function hu(t2) {
    t2.h?.bindFramebuffer(t2.h.FRAMEBUFFER, null);
  }
  var uu = class {
    A() {
      return "\n  precision mediump float;\n  varying vec2 vTex;\n  uniform sampler2D inputTexture;\n  void main() {\n    gl_FragColor = texture2D(inputTexture, vTex);\n  }\n ";
    }
    u() {
      var t2 = this.h;
      if (this.i = tu(t2.createProgram(), "Failed to create WebGL program"), this.aa = ru(this, "\n  attribute vec2 aVertex;\n  attribute vec2 aTex;\n  varying vec2 vTex;\n  void main(void) {\n    gl_Position = vec4(aVertex, 0.0, 1.0);\n    vTex = aTex;\n  }", t2.VERTEX_SHADER), this.W = ru(this, this.A(), t2.FRAGMENT_SHADER), t2.linkProgram(this.i), !t2.getProgramParameter(this.i, t2.LINK_STATUS)) throw Error(`Error during program linking: ${t2.getProgramInfoLog(this.i)}`);
      this.G = t2.getAttribLocation(this.i, "aVertex"), this.J = t2.getAttribLocation(this.i, "aTex");
    }
    I() {
    }
    m() {
    }
    close() {
      if (this.i) {
        let t2 = this.h;
        t2.deleteProgram(this.i), t2.deleteShader(this.aa), t2.deleteShader(this.W);
      }
      this.D && this.h.deleteFramebuffer(this.D), this.F && this.F.close(), this.l && this.l.close();
    }
  };
  var cu = class extends uu {
    A() {
      return "\n  precision mediump float;\n  uniform sampler2D backgroundTexture;\n  uniform sampler2D maskTexture;\n  uniform sampler2D colorMappingTexture;\n  varying vec2 vTex;\n  void main() {\n    vec4 backgroundColor = texture2D(backgroundTexture, vTex);\n    float category = texture2D(maskTexture, vTex).r;\n    vec4 categoryColor = texture2D(colorMappingTexture, vec2(category, 0.0));\n    gl_FragColor = mix(backgroundColor, categoryColor, categoryColor.a);\n  }\n ";
    }
    I() {
      var t2 = this.h;
      t2.activeTexture(t2.TEXTURE1), this.o = ou(this, t2, t2.LINEAR), t2.activeTexture(t2.TEXTURE2), this.v = ou(this, t2, t2.NEAREST);
    }
    u() {
      super.u();
      var t2 = this.h;
      this.H = tu(t2.getUniformLocation(this.i, "backgroundTexture"), "Uniform location"), this.O = tu(t2.getUniformLocation(this.i, "colorMappingTexture"), "Uniform location"), this.L = tu(t2.getUniformLocation(this.i, "maskTexture"), "Uniform location");
    }
    m() {
      super.m();
      var t2 = this.h;
      t2.uniform1i(this.L, 0), t2.uniform1i(this.H, 1), t2.uniform1i(this.O, 2);
    }
    close() {
      this.o && this.h.deleteTexture(this.o), this.v && this.h.deleteTexture(this.v), super.close();
    }
  };
  var lu = class extends uu {
    A() {
      return "\n  precision mediump float;\n  uniform sampler2D maskTexture;\n  uniform sampler2D defaultTexture;\n  uniform sampler2D overlayTexture;\n  varying vec2 vTex;\n  void main() {\n    float confidence = texture2D(maskTexture, vTex).r;\n    vec4 defaultColor = texture2D(defaultTexture, vTex);\n    vec4 overlayColor = texture2D(overlayTexture, vTex);\n    // Apply the alpha from the overlay and merge in the default color\n    overlayColor = mix(defaultColor, overlayColor, overlayColor.a);\n    gl_FragColor = mix(defaultColor, overlayColor, confidence);\n  }\n ";
    }
    I() {
      var t2 = this.h;
      t2.activeTexture(t2.TEXTURE1), this.v = ou(this, t2), t2.activeTexture(t2.TEXTURE2), this.o = ou(this, t2);
    }
    u() {
      super.u();
      var t2 = this.h;
      this.L = tu(t2.getUniformLocation(this.i, "defaultTexture"), "Uniform location"), this.H = tu(t2.getUniformLocation(this.i, "overlayTexture"), "Uniform location"), this.K = tu(t2.getUniformLocation(this.i, "maskTexture"), "Uniform location");
    }
    m() {
      super.m();
      var t2 = this.h;
      t2.uniform1i(this.K, 0), t2.uniform1i(this.L, 1), t2.uniform1i(this.H, 2);
    }
    close() {
      this.v && this.h.deleteTexture(this.v), this.o && this.h.deleteTexture(this.o), super.close();
    }
  };
  function du(t2, e2) {
    switch (e2) {
      case 0:
        return t2.h.find((t3) => t3 instanceof Uint8Array);
      case 1:
        return t2.h.find((t3) => t3 instanceof Float32Array);
      case 2:
        return t2.h.find((t3) => "undefined" != typeof WebGLTexture && t3 instanceof WebGLTexture);
      default:
        throw Error(`Type is not supported: ${e2}`);
    }
  }
  function fu(t2) {
    var e2 = du(t2, 1);
    if (!e2) {
      if (e2 = du(t2, 0)) e2 = new Float32Array(e2).map((t3) => t3 / 255);
      else {
        e2 = new Float32Array(t2.width * t2.height);
        let n2 = mu(t2);
        var r2 = vu(t2);
        if (au(r2, n2, pu(t2)), "iPad Simulator;iPhone Simulator;iPod Simulator;iPad;iPhone;iPod".split(";").includes(navigator.platform) || navigator.userAgent.includes("Mac") && "document" in self && "ontouchend" in self.document) {
          r2 = new Float32Array(t2.width * t2.height * 4), n2.readPixels(0, 0, t2.width, t2.height, n2.RGBA, n2.FLOAT, r2);
          for (let t3 = 0, n3 = 0; t3 < e2.length; ++t3, n3 += 4) e2[t3] = r2[n3];
        } else n2.readPixels(0, 0, t2.width, t2.height, n2.RED, n2.FLOAT, e2);
      }
      t2.h.push(e2);
    }
    return e2;
  }
  function pu(t2) {
    var e2 = du(t2, 2);
    if (!e2) {
      let r2 = mu(t2);
      e2 = _u(t2);
      let n2 = fu(t2), i2 = gu(t2);
      r2.texImage2D(r2.TEXTURE_2D, 0, i2, t2.width, t2.height, 0, r2.RED, r2.FLOAT, n2), yu(t2);
    }
    return e2;
  }
  function mu(t2) {
    if (!t2.canvas) throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");
    return t2.m || (t2.m = tu(t2.canvas.getContext("webgl2"), "You cannot use a canvas that is already bound to a different type of rendering context.")), t2.m;
  }
  function gu(t2) {
    if (t2 = mu(t2), !Eu) if (t2.getExtension("EXT_color_buffer_float") && t2.getExtension("OES_texture_float_linear") && t2.getExtension("EXT_float_blend")) Eu = t2.R32F;
    else {
      if (!t2.getExtension("EXT_color_buffer_half_float")) throw Error("GPU does not fully support 4-channel float32 or float16 formats");
      Eu = t2.R16F;
    }
    return Eu;
  }
  function vu(t2) {
    return t2.u || (t2.u = new uu()), t2.u;
  }
  function _u(t2) {
    var e2 = mu(t2);
    e2.viewport(0, 0, t2.width, t2.height), e2.activeTexture(e2.TEXTURE0);
    var r2 = du(t2, 2);
    return r2 || (r2 = ou(vu(t2), e2, t2.v ? e2.LINEAR : e2.NEAREST), t2.h.push(r2), t2.l = true), e2.bindTexture(e2.TEXTURE_2D, r2), r2;
  }
  function yu(t2) {
    t2.m.bindTexture(t2.m.TEXTURE_2D, null);
  }
  var Eu;
  var wu = class {
    constructor(t2, e2, r2, n2, i2, s2, o2) {
      this.h = t2, this.v = e2, this.l = r2, this.canvas = n2, this.u = i2, this.width = s2, this.height = o2, this.l && (0 === --Au && console.error("You seem to be creating MPMask instances without invoking .close(). This leaks resources."));
    }
    J() {
      return !!du(this, 0);
    }
    I() {
      return !!du(this, 1);
    }
    D() {
      return !!du(this, 2);
    }
    A() {
      return (e2 = du(t2 = this, 0)) || (e2 = fu(t2), e2 = new Uint8Array(e2.map((t3) => Math.round(255 * t3))), t2.h.push(e2)), e2;
      var t2, e2;
    }
    o() {
      return fu(this);
    }
    i() {
      return pu(this);
    }
    F() {
      var t2 = [];
      for (let e2 of this.h) {
        let r2;
        if (e2 instanceof Uint8Array) r2 = new Uint8Array(e2);
        else if (e2 instanceof Float32Array) r2 = new Float32Array(e2);
        else {
          if (!(e2 instanceof WebGLTexture)) throw Error(`Type is not supported: ${e2}`);
          {
            let t3 = mu(this), e3 = vu(this);
            t3.activeTexture(t3.TEXTURE1), r2 = ou(e3, t3, this.v ? t3.LINEAR : t3.NEAREST), t3.bindTexture(t3.TEXTURE_2D, r2);
            let n2 = gu(this);
            t3.texImage2D(t3.TEXTURE_2D, 0, n2, this.width, this.height, 0, t3.RED, t3.FLOAT, null), t3.bindTexture(t3.TEXTURE_2D, null), au(e3, t3, r2), su(e3, t3, false, () => {
              _u(this), t3.clearColor(0, 0, 0, 0), t3.clear(t3.COLOR_BUFFER_BIT), t3.drawArrays(t3.TRIANGLE_FAN, 0, 4), yu(this);
            }), hu(e3), yu(this);
          }
        }
        t2.push(r2);
      }
      return new wu(t2, this.v, this.D(), this.canvas, this.u, this.width, this.height);
    }
    close() {
      this.l && mu(this).deleteTexture(du(this, 2)), Au = -1;
    }
  };
  wu.prototype.close = wu.prototype.close, wu.prototype.clone = wu.prototype.F, wu.prototype.getAsWebGLTexture = wu.prototype.i, wu.prototype.getAsFloat32Array = wu.prototype.o, wu.prototype.getAsUint8Array = wu.prototype.A, wu.prototype.hasWebGLTexture = wu.prototype.D, wu.prototype.hasFloat32Array = wu.prototype.I, wu.prototype.hasUint8Array = wu.prototype.J;
  var Au = 250;
  var Tu = { color: "white", lineWidth: 4, radius: 6 };
  function bu(t2) {
    return { ...Tu, fillColor: (t2 = t2 || {}).color, ...t2 };
  }
  function ku(t2, e2) {
    return t2 instanceof Function ? t2(e2) : t2;
  }
  function Su(t2, e2, r2) {
    return Math.max(Math.min(e2, r2), Math.min(Math.max(e2, r2), t2));
  }
  function Lu(t2) {
    if (!t2.m) throw Error("CPU rendering requested but CanvasRenderingContext2D not provided.");
    return t2.m;
  }
  function xu(t2) {
    if (!t2.v) throw Error("GPU rendering requested but WebGL2RenderingContext not provided.");
    return t2.v;
  }
  function Fu(t2, e2, r2) {
    if (e2.D()) r2(e2.i());
    else {
      let n2 = e2.I() ? e2.o() : e2.A();
      t2.u = t2.u ?? new uu();
      let i2 = xu(t2);
      r2((t2 = new wu([n2], e2.v, false, i2.canvas, t2.u, e2.width, e2.height)).i()), t2.close();
    }
  }
  function Iu(t2, e2, r2, n2) {
    var i2 = (function(t3) {
      return t3.h || (t3.h = new cu()), t3.h;
    })(t2), s2 = xu(t2), o2 = Array.isArray(r2) ? new ImageData(new Uint8ClampedArray(r2), 1, 1) : r2;
    su(i2, s2, true, () => {
      !(function(t4, e3, r3, n3) {
        var i3 = t4.h;
        if (i3.activeTexture(i3.TEXTURE0), i3.bindTexture(i3.TEXTURE_2D, e3), i3.activeTexture(i3.TEXTURE1), i3.bindTexture(i3.TEXTURE_2D, t4.o), i3.texImage2D(i3.TEXTURE_2D, 0, i3.RGBA, i3.RGBA, i3.UNSIGNED_BYTE, r3), t4.K && (function(t5, e4) {
          if (t5 !== e4) return false;
          t5 = t5.entries(), e4 = e4.entries();
          for (let [r4, n4] of t5) {
            t5 = r4;
            let i4 = n4, s3 = e4.next();
            if (s3.done) return false;
            let [o3, a2] = s3.value;
            if (t5 !== o3 || i4[0] !== a2[0] || i4[1] !== a2[1] || i4[2] !== a2[2] || i4[3] !== a2[3]) return false;
          }
          return !!e4.next().done;
        })(t4.K, n3)) i3.activeTexture(i3.TEXTURE2), i3.bindTexture(i3.TEXTURE_2D, t4.v);
        else {
          t4.K = n3;
          let e4 = Array(1024).fill(0);
          n3.forEach((t5, r4) => {
            if (4 !== t5.length) throw Error(`Color at index ${r4} is not a four-channel value.`);
            e4[4 * r4] = t5[0], e4[4 * r4 + 1] = t5[1], e4[4 * r4 + 2] = t5[2], e4[4 * r4 + 3] = t5[3];
          }), i3.activeTexture(i3.TEXTURE2), i3.bindTexture(i3.TEXTURE_2D, t4.v), i3.texImage2D(i3.TEXTURE_2D, 0, i3.RGBA, 256, 1, 0, i3.RGBA, i3.UNSIGNED_BYTE, new Uint8Array(e4));
        }
      })(i2, e2, o2, n2), s2.clearColor(0, 0, 0, 0), s2.clear(s2.COLOR_BUFFER_BIT), s2.drawArrays(s2.TRIANGLE_FAN, 0, 4);
      var t3 = i2.h;
      t3.activeTexture(t3.TEXTURE0), t3.bindTexture(t3.TEXTURE_2D, null), t3.activeTexture(t3.TEXTURE1), t3.bindTexture(t3.TEXTURE_2D, null), t3.activeTexture(t3.TEXTURE2), t3.bindTexture(t3.TEXTURE_2D, null);
    });
  }
  function Ru(t2, e2, r2, n2) {
    var i2 = xu(t2), s2 = (function(t3) {
      return t3.i || (t3.i = new lu()), t3.i;
    })(t2), o2 = Array.isArray(r2) ? new ImageData(new Uint8ClampedArray(r2), 1, 1) : r2, a2 = Array.isArray(n2) ? new ImageData(new Uint8ClampedArray(n2), 1, 1) : n2;
    su(s2, i2, true, () => {
      var t3 = s2.h;
      t3.activeTexture(t3.TEXTURE0), t3.bindTexture(t3.TEXTURE_2D, e2), t3.activeTexture(t3.TEXTURE1), t3.bindTexture(t3.TEXTURE_2D, s2.v), t3.texImage2D(t3.TEXTURE_2D, 0, t3.RGBA, t3.RGBA, t3.UNSIGNED_BYTE, o2), t3.activeTexture(t3.TEXTURE2), t3.bindTexture(t3.TEXTURE_2D, s2.o), t3.texImage2D(t3.TEXTURE_2D, 0, t3.RGBA, t3.RGBA, t3.UNSIGNED_BYTE, a2), i2.clearColor(0, 0, 0, 0), i2.clear(i2.COLOR_BUFFER_BIT), i2.drawArrays(i2.TRIANGLE_FAN, 0, 4), i2.bindTexture(i2.TEXTURE_2D, null), (t3 = s2.h).activeTexture(t3.TEXTURE0), t3.bindTexture(t3.TEXTURE_2D, null), t3.activeTexture(t3.TEXTURE1), t3.bindTexture(t3.TEXTURE_2D, null), t3.activeTexture(t3.TEXTURE2), t3.bindTexture(t3.TEXTURE_2D, null);
    });
  }
  var Cu = class {
    constructor(t2, e2) {
      "undefined" != typeof CanvasRenderingContext2D && t2 instanceof CanvasRenderingContext2D || t2 instanceof OffscreenCanvasRenderingContext2D ? (this.m = t2, this.v = e2) : this.v = t2;
    }
    A(t2, e2) {
      if (t2) {
        var r2 = Lu(this);
        e2 = bu(e2), r2.save();
        var n2 = r2.canvas, i2 = 0;
        for (let s2 of t2) r2.fillStyle = ku(e2.fillColor, { index: i2, from: s2 }), r2.strokeStyle = ku(e2.color, { index: i2, from: s2 }), r2.lineWidth = ku(e2.lineWidth, { index: i2, from: s2 }), (t2 = new Path2D()).arc(s2.x * n2.width, s2.y * n2.height, ku(e2.radius, { index: i2, from: s2 }), 0, 2 * Math.PI), r2.fill(t2), r2.stroke(t2), ++i2;
        r2.restore();
      }
    }
    o(t2, e2, r2) {
      if (t2 && e2) {
        var n2 = Lu(this);
        r2 = bu(r2), n2.save();
        var i2 = n2.canvas, s2 = 0;
        for (let o2 of e2) {
          n2.beginPath(), e2 = t2[o2.start];
          let a2 = t2[o2.end];
          e2 && a2 && (n2.strokeStyle = ku(r2.color, { index: s2, from: e2, to: a2 }), n2.lineWidth = ku(r2.lineWidth, { index: s2, from: e2, to: a2 }), n2.moveTo(e2.x * i2.width, e2.y * i2.height), n2.lineTo(a2.x * i2.width, a2.y * i2.height)), ++s2, n2.stroke();
        }
        n2.restore();
      }
    }
    D(t2, e2) {
      var r2 = Lu(this);
      e2 = bu(e2), r2.save(), r2.beginPath(), r2.lineWidth = ku(e2.lineWidth, {}), r2.strokeStyle = ku(e2.color, {}), r2.fillStyle = ku(e2.fillColor, {}), r2.moveTo(t2.originX, t2.originY), r2.lineTo(t2.originX + t2.width, t2.originY), r2.lineTo(t2.originX + t2.width, t2.originY + t2.height), r2.lineTo(t2.originX, t2.originY + t2.height), r2.lineTo(t2.originX, t2.originY), r2.stroke(), r2.fill(), r2.restore();
    }
    l(t2, e2, r2 = [0, 0, 0, 255]) {
      this.m ? (function(t3, e3, r3, n2) {
        var i2 = xu(t3);
        Fu(t3, e3, (e4) => {
          Iu(t3, e4, r3, n2), (e4 = Lu(t3)).drawImage(i2.canvas, 0, 0, e4.canvas.width, e4.canvas.height);
        });
      })(this, t2, r2, e2) : Iu(this, t2.i(), r2, e2);
    }
    F(t2, e2, r2) {
      this.m ? (function(t3, e3, r3, n2) {
        var i2 = xu(t3);
        Fu(t3, e3, (e4) => {
          Ru(t3, e4, r3, n2), (e4 = Lu(t3)).drawImage(i2.canvas, 0, 0, e4.canvas.width, e4.canvas.height);
        });
      })(this, t2, e2, r2) : Ru(this, t2.i(), e2, r2);
    }
    close() {
      this.h?.close(), this.h = void 0, this.i?.close(), this.i = void 0, this.u?.close(), this.u = void 0;
    }
  };
  function Nu(t2, e2) {
    switch (e2) {
      case 0:
        return t2.h.find((t3) => t3 instanceof ImageData);
      case 1:
        return t2.h.find((t3) => "undefined" != typeof ImageBitmap && t3 instanceof ImageBitmap);
      case 2:
        return t2.h.find((t3) => "undefined" != typeof WebGLTexture && t3 instanceof WebGLTexture);
      default:
        throw Error(`Type is not supported: ${e2}`);
    }
  }
  function Ou(t2) {
    var e2 = Nu(t2, 0);
    if (!e2) {
      e2 = $u(t2);
      let r2 = Mu(t2), n2 = new Uint8Array(t2.width * t2.height * 4);
      au(r2, e2, Du(t2)), e2.readPixels(0, 0, t2.width, t2.height, e2.RGBA, e2.UNSIGNED_BYTE, n2), hu(r2), e2 = new ImageData(new Uint8ClampedArray(n2.buffer), t2.width, t2.height), t2.h.push(e2);
    }
    return e2;
  }
  function Du(t2) {
    var e2 = Nu(t2, 2);
    if (!e2) {
      let r2 = $u(t2);
      e2 = Pu(t2);
      let n2 = Nu(t2, 1) || Ou(t2);
      r2.texImage2D(r2.TEXTURE_2D, 0, r2.RGBA, r2.RGBA, r2.UNSIGNED_BYTE, n2), Bu(t2);
    }
    return e2;
  }
  function $u(t2) {
    if (!t2.canvas) throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");
    return t2.i || (t2.i = tu(t2.canvas.getContext("webgl2"), "You cannot use a canvas that is already bound to a different type of rendering context.")), t2.i;
  }
  function Mu(t2) {
    return t2.m || (t2.m = new uu()), t2.m;
  }
  function Pu(t2) {
    var e2 = $u(t2);
    e2.viewport(0, 0, t2.width, t2.height), e2.activeTexture(e2.TEXTURE0);
    var r2 = Nu(t2, 2);
    return r2 || (r2 = ou(Mu(t2), e2), t2.h.push(r2), t2.u = true), e2.bindTexture(e2.TEXTURE_2D, r2), r2;
  }
  function Bu(t2) {
    t2.i.bindTexture(t2.i.TEXTURE_2D, null);
  }
  function Uu(t2) {
    var e2 = $u(t2);
    return su(Mu(t2), e2, true, () => (function(t3, e3) {
      var r2 = t3.canvas;
      if (r2.width === t3.width && r2.height === t3.height) return e3();
      var n2 = r2.width, i2 = r2.height;
      return r2.width = t3.width, r2.height = t3.height, t3 = e3(), r2.width = n2, r2.height = i2, t3;
    })(t2, () => {
      if (e2.bindFramebuffer(e2.FRAMEBUFFER, null), e2.clearColor(0, 0, 0, 0), e2.clear(e2.COLOR_BUFFER_BIT), e2.drawArrays(e2.TRIANGLE_FAN, 0, 4), !(t2.canvas instanceof OffscreenCanvas)) throw Error("Conversion to ImageBitmap requires that the MediaPipe Tasks is initialized with an OffscreenCanvas");
      return t2.canvas.transferToImageBitmap();
    }));
  }
  Cu.prototype.close = Cu.prototype.close, Cu.prototype.drawConfidenceMask = Cu.prototype.F, Cu.prototype.drawCategoryMask = Cu.prototype.l, Cu.prototype.drawBoundingBox = Cu.prototype.D, Cu.prototype.drawConnectors = Cu.prototype.o, Cu.prototype.drawLandmarks = Cu.prototype.A, Cu.lerp = function(t2, e2, r2, n2, i2) {
    return Su(n2 * (1 - (t2 - e2) / (r2 - e2)) + i2 * (1 - (r2 - t2) / (r2 - e2)), n2, i2);
  }, Cu.clamp = Su;
  var ju = class {
    constructor(t2, e2, r2, n2, i2, s2, o2) {
      this.h = t2, this.v = e2, this.u = r2, this.canvas = n2, this.m = i2, this.width = s2, this.height = o2, (this.v || this.u) && (0 === --Gu && console.error("You seem to be creating MPImage instances without invoking .close(). This leaks resources."));
    }
    J() {
      return !!Nu(this, 0);
    }
    l() {
      return !!Nu(this, 1);
    }
    D() {
      return !!Nu(this, 2);
    }
    I() {
      return Ou(this);
    }
    A() {
      var t2 = Nu(this, 1);
      return t2 || (Du(this), Pu(this), t2 = Uu(this), Bu(this), this.h.push(t2), this.v = true), t2;
    }
    o() {
      return Du(this);
    }
    F() {
      var t2 = [];
      for (let e2 of this.h) {
        let r2;
        if (e2 instanceof ImageData) r2 = new ImageData(e2.data, this.width, this.height);
        else if (e2 instanceof WebGLTexture) {
          let t3 = $u(this), e3 = Mu(this);
          t3.activeTexture(t3.TEXTURE1), r2 = ou(e3, t3), t3.bindTexture(t3.TEXTURE_2D, r2), t3.texImage2D(t3.TEXTURE_2D, 0, t3.RGBA, this.width, this.height, 0, t3.RGBA, t3.UNSIGNED_BYTE, null), t3.bindTexture(t3.TEXTURE_2D, null), au(e3, t3, r2), su(e3, t3, false, () => {
            Pu(this), t3.clearColor(0, 0, 0, 0), t3.clear(t3.COLOR_BUFFER_BIT), t3.drawArrays(t3.TRIANGLE_FAN, 0, 4), Bu(this);
          }), hu(e3), Bu(this);
        } else {
          if (!(e2 instanceof ImageBitmap)) throw Error(`Type is not supported: ${e2}`);
          Du(this), Pu(this), r2 = Uu(this), Bu(this);
        }
        t2.push(r2);
      }
      return new ju(t2, this.l(), this.D(), this.canvas, this.m, this.width, this.height);
    }
    close() {
      this.v && Nu(this, 1).close(), this.u && $u(this).deleteTexture(Nu(this, 2)), Gu = -1;
    }
  };
  ju.prototype.close = ju.prototype.close, ju.prototype.clone = ju.prototype.F, ju.prototype.getAsWebGLTexture = ju.prototype.o, ju.prototype.getAsImageBitmap = ju.prototype.A, ju.prototype.getAsImageData = ju.prototype.I, ju.prototype.hasWebGLTexture = ju.prototype.D, ju.prototype.hasImageBitmap = ju.prototype.l, ju.prototype.hasImageData = ju.prototype.J;
  var Gu = 250;
  function Hu(...t2) {
    return t2.map(([t3, e2]) => ({ start: t3, end: e2 }));
  }
  var Vu;
  var Wu = jh((Vu = Uh(Ph), class extends Vu {
    get ha() {
      return this.j;
    }
    wa(t2, e2, r2) {
      Nh(this, e2, (e3) => {
        var [n2, i2] = Oh(this, t2, e3);
        this.ha._addBoundTextureAsImageToStream(e3, n2, i2, r2);
      });
    }
    ka(t2, e2) {
      $h(this, t2, e2), Nh(this, t2, (t3) => {
        this.ha._attachImageListener(t3);
      });
    }
    la(t2, e2) {
      Mh(this, t2, e2), Nh(this, t2, (t3) => {
        this.ha._attachImageVectorListener(t3);
      });
    }
  }));
  var Ku = class extends Wu {
  };
  async function Xu(t2, e2, r2) {
    return Wh(t2, r2.canvas ?? (Ih() ? void 0 : document.createElement("canvas")), e2, r2);
  }
  function zu(t2, e2, r2, n2) {
    if (t2.m && void 0 !== n2) {
      var i2 = yr(t2.baseOptions, Uo, 3);
      i2?.h() || i2?.m()?.h() ? (++(i2 = t2.m).h.S, i2.i.set(n2, performance.now())) : (++(i2 = t2.m).h.P, i2.i.set(n2, performance.now()));
    }
    if (t2.ja) {
      if (i2 = new xo(), r2?.regionOfInterest) {
        if (!t2.va) throw Error("This task doesn't support region-of-interest.");
        let e3 = r2.regionOfInterest;
        if (e3.left >= e3.right || e3.top >= e3.bottom) throw Error("Expected RectF with left < right and top < bottom.");
        if (e3.left < 0 || e3.top < 0 || e3.right > 1 || e3.bottom > 1) throw Error("Expected RectF values to be in [0,1].");
        Or(i2, 1, (e3.left + e3.right) / 2), Or(i2, 2, (e3.top + e3.bottom) / 2), Or(i2, 4, e3.right - e3.left), Or(i2, 3, e3.bottom - e3.top);
      } else Or(i2, 1, 0.5), Or(i2, 2, 0.5), Or(i2, 4, 1), Or(i2, 3, 1);
      if (r2?.rotationDegrees) {
        if (r2?.rotationDegrees % 90 != 0) throw Error("Expected rotation to be a multiple of 90\xB0.");
        if (Or(i2, 5, -Math.PI * r2.rotationDegrees / 180), r2?.rotationDegrees % 180 != 0) {
          let [t3, n3] = Ch(e2);
          r2 = Fr(i2, 4) * t3 / n3, Or(i2, 4, Fr(i2, 3) * n3 / t3), Or(i2, 3, r2);
        }
      }
      t2.h.addProtoToStream(i2.h(), "mediapipe.NormalizedRect", t2.ja, n2);
    }
    t2.h.wa(e2, t2.ua, n2 ?? performance.now()), t2.finishProcessing(n2);
  }
  function Yu(t2, e2, r2) {
    if (t2.K) throw Error("Task is not initialized with image mode. 'runningMode' must be set to 'IMAGE'.");
    zu(t2, e2, r2, t2.I + 1);
  }
  function qu(t2, e2, r2, n2) {
    if (!t2.K) throw Error("Task is not initialized with video mode. 'runningMode' must be set to 'VIDEO'.");
    zu(t2, e2, r2, n2);
  }
  function Ju(t2, e2, r2, n2) {
    var i2 = e2.data, s2 = e2.width, o2 = s2 * (e2 = e2.height);
    if ((i2 instanceof Uint8Array || i2 instanceof Float32Array) && i2.length !== o2) throw Error("Unsupported channel count: " + i2.length / o2);
    return t2 = new wu([i2], r2, false, t2.h.j.canvas, t2.aa, s2, e2), n2 ? t2.F() : t2;
  }
  var Zu = class extends Qh {
    constructor(t2, e2, r2, n2) {
      super(t2), this.h = t2, this.ua = e2, this.ja = r2, this.va = n2, this.aa = new uu(), this.K = false;
    }
    u(t2, e2 = true, r2 = false, n2 = false) {
      if ("runningMode" in t2 && (this.K = !!t2.runningMode && "IMAGE" !== t2.runningMode, er(this.baseOptions, 2, Xt(this.K))), void 0 !== t2.canvas && this.h.j.canvas !== t2.canvas) throw Error("You must create a new task to reset the canvas.");
      return super.u(t2, e2, r2, n2);
    }
    close() {
      this.aa.close(), super.close();
    }
  };
  Zu.prototype.close = Zu.prototype.close;
  var Qu = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "image_in", "norm_rect_in", false), this.l = { detections: [] }, Tr(t2 = this.i = new Xo(), 0, 1, e2 = new Ho()), Or(this.i, 2, 0.5), Or(this.i, 3, 0.3);
    }
    D() {
      return "FaceDetector";
    }
    get baseOptions() {
      return yr(this.i, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.i, 0, 1, t2);
    }
    C(t2) {
      return "minDetectionConfidence" in t2 && Or(this.i, 2, t2.minDetectionConfidence ?? 0.5), "minSuppressionThreshold" in t2 && Or(this.i, 3, t2.minSuppressionThreshold ?? 0.3), this.u(t2);
    }
    o(t2, e2) {
      return this.l = { detections: [] }, Yu(this, t2, e2), this.l;
    }
    A(t2, e2, r2) {
      return this.l = { detections: [] }, qu(this, t2, r2, e2), this.l;
    }
    v() {
      var t2 = new co();
      ho(t2, "image_in"), ho(t2, "norm_rect_in"), uo(t2, "detections");
      var e2 = new Zs();
      ni(e2, Yo, this.i);
      var r2 = new no();
      Dr(r2, 2, "mediapipe.tasks.vision.face_detector.FaceDetectorGraph"), eo(r2, "IMAGE:image_in"), eo(r2, "NORM_RECT:norm_rect_in"), ro(r2, "DETECTIONS:detections"), r2.C(e2), ao(t2, r2), this.h.attachProtoVectorListener("detections", (t3, e3) => {
        for (let e4 of t3) t3 = wo(e4), this.l.detections.push(Ga(t3));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("detections", (t3) => {
        Yh(this, t3);
      }), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  Qu.prototype.detectForVideo = Qu.prototype.A, Qu.prototype.detect = Qu.prototype.o, Qu.prototype.setOptions = Qu.prototype.C, Qu.createFromModelPath = async function(t2, e2) {
    return Xu(Qu, t2, { baseOptions: { modelAssetPath: e2 } });
  }, Qu.createFromModelBuffer = function(t2, e2) {
    return Xu(Qu, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, Qu.createFromOptions = function(t2, e2) {
    return Xu(Qu, t2, e2);
  };
  var tc = Hu([61, 146], [146, 91], [91, 181], [181, 84], [84, 17], [17, 314], [314, 405], [405, 321], [321, 375], [375, 291], [61, 185], [185, 40], [40, 39], [39, 37], [37, 0], [0, 267], [267, 269], [269, 270], [270, 409], [409, 291], [78, 95], [95, 88], [88, 178], [178, 87], [87, 14], [14, 317], [317, 402], [402, 318], [318, 324], [324, 308], [78, 191], [191, 80], [80, 81], [81, 82], [82, 13], [13, 312], [312, 311], [311, 310], [310, 415], [415, 308]);
  var ec = Hu([263, 249], [249, 390], [390, 373], [373, 374], [374, 380], [380, 381], [381, 382], [382, 362], [263, 466], [466, 388], [388, 387], [387, 386], [386, 385], [385, 384], [384, 398], [398, 362]);
  var rc = Hu([276, 283], [283, 282], [282, 295], [295, 285], [300, 293], [293, 334], [334, 296], [296, 336]);
  var nc = Hu([474, 475], [475, 476], [476, 477], [477, 474]);
  var ic = Hu([33, 7], [7, 163], [163, 144], [144, 145], [145, 153], [153, 154], [154, 155], [155, 133], [33, 246], [246, 161], [161, 160], [160, 159], [159, 158], [158, 157], [157, 173], [173, 133]);
  var sc = Hu([46, 53], [53, 52], [52, 65], [65, 55], [70, 63], [63, 105], [105, 66], [66, 107]);
  var oc = Hu([469, 470], [470, 471], [471, 472], [472, 469]);
  var ac = Hu([10, 338], [338, 297], [297, 332], [332, 284], [284, 251], [251, 389], [389, 356], [356, 454], [454, 323], [323, 361], [361, 288], [288, 397], [397, 365], [365, 379], [379, 378], [378, 400], [400, 377], [377, 152], [152, 148], [148, 176], [176, 149], [149, 150], [150, 136], [136, 172], [172, 58], [58, 132], [132, 93], [93, 234], [234, 127], [127, 162], [162, 21], [21, 54], [54, 103], [103, 67], [67, 109], [109, 10]);
  var hc = [...tc, ...ec, ...rc, ...ic, ...sc, ...ac];
  var uc = Hu([127, 34], [34, 139], [139, 127], [11, 0], [0, 37], [37, 11], [232, 231], [231, 120], [120, 232], [72, 37], [37, 39], [39, 72], [128, 121], [121, 47], [47, 128], [232, 121], [121, 128], [128, 232], [104, 69], [69, 67], [67, 104], [175, 171], [171, 148], [148, 175], [118, 50], [50, 101], [101, 118], [73, 39], [39, 40], [40, 73], [9, 151], [151, 108], [108, 9], [48, 115], [115, 131], [131, 48], [194, 204], [204, 211], [211, 194], [74, 40], [40, 185], [185, 74], [80, 42], [42, 183], [183, 80], [40, 92], [92, 186], [186, 40], [230, 229], [229, 118], [118, 230], [202, 212], [212, 214], [214, 202], [83, 18], [18, 17], [17, 83], [76, 61], [61, 146], [146, 76], [160, 29], [29, 30], [30, 160], [56, 157], [157, 173], [173, 56], [106, 204], [204, 194], [194, 106], [135, 214], [214, 192], [192, 135], [203, 165], [165, 98], [98, 203], [21, 71], [71, 68], [68, 21], [51, 45], [45, 4], [4, 51], [144, 24], [24, 23], [23, 144], [77, 146], [146, 91], [91, 77], [205, 50], [50, 187], [187, 205], [201, 200], [200, 18], [18, 201], [91, 106], [106, 182], [182, 91], [90, 91], [91, 181], [181, 90], [85, 84], [84, 17], [17, 85], [206, 203], [203, 36], [36, 206], [148, 171], [171, 140], [140, 148], [92, 40], [40, 39], [39, 92], [193, 189], [189, 244], [244, 193], [159, 158], [158, 28], [28, 159], [247, 246], [246, 161], [161, 247], [236, 3], [3, 196], [196, 236], [54, 68], [68, 104], [104, 54], [193, 168], [168, 8], [8, 193], [117, 228], [228, 31], [31, 117], [189, 193], [193, 55], [55, 189], [98, 97], [97, 99], [99, 98], [126, 47], [47, 100], [100, 126], [166, 79], [79, 218], [218, 166], [155, 154], [154, 26], [26, 155], [209, 49], [49, 131], [131, 209], [135, 136], [136, 150], [150, 135], [47, 126], [126, 217], [217, 47], [223, 52], [52, 53], [53, 223], [45, 51], [51, 134], [134, 45], [211, 170], [170, 140], [140, 211], [67, 69], [69, 108], [108, 67], [43, 106], [106, 91], [91, 43], [230, 119], [119, 120], [120, 230], [226, 130], [130, 247], [247, 226], [63, 53], [53, 52], [52, 63], [238, 20], [20, 242], [242, 238], [46, 70], [70, 156], [156, 46], [78, 62], [62, 96], [96, 78], [46, 53], [53, 63], [63, 46], [143, 34], [34, 227], [227, 143], [123, 117], [117, 111], [111, 123], [44, 125], [125, 19], [19, 44], [236, 134], [134, 51], [51, 236], [216, 206], [206, 205], [205, 216], [154, 153], [153, 22], [22, 154], [39, 37], [37, 167], [167, 39], [200, 201], [201, 208], [208, 200], [36, 142], [142, 100], [100, 36], [57, 212], [212, 202], [202, 57], [20, 60], [60, 99], [99, 20], [28, 158], [158, 157], [157, 28], [35, 226], [226, 113], [113, 35], [160, 159], [159, 27], [27, 160], [204, 202], [202, 210], [210, 204], [113, 225], [225, 46], [46, 113], [43, 202], [202, 204], [204, 43], [62, 76], [76, 77], [77, 62], [137, 123], [123, 116], [116, 137], [41, 38], [38, 72], [72, 41], [203, 129], [129, 142], [142, 203], [64, 98], [98, 240], [240, 64], [49, 102], [102, 64], [64, 49], [41, 73], [73, 74], [74, 41], [212, 216], [216, 207], [207, 212], [42, 74], [74, 184], [184, 42], [169, 170], [170, 211], [211, 169], [170, 149], [149, 176], [176, 170], [105, 66], [66, 69], [69, 105], [122, 6], [6, 168], [168, 122], [123, 147], [147, 187], [187, 123], [96, 77], [77, 90], [90, 96], [65, 55], [55, 107], [107, 65], [89, 90], [90, 180], [180, 89], [101, 100], [100, 120], [120, 101], [63, 105], [105, 104], [104, 63], [93, 137], [137, 227], [227, 93], [15, 86], [86, 85], [85, 15], [129, 102], [102, 49], [49, 129], [14, 87], [87, 86], [86, 14], [55, 8], [8, 9], [9, 55], [100, 47], [47, 121], [121, 100], [145, 23], [23, 22], [22, 145], [88, 89], [89, 179], [179, 88], [6, 122], [122, 196], [196, 6], [88, 95], [95, 96], [96, 88], [138, 172], [172, 136], [136, 138], [215, 58], [58, 172], [172, 215], [115, 48], [48, 219], [219, 115], [42, 80], [80, 81], [81, 42], [195, 3], [3, 51], [51, 195], [43, 146], [146, 61], [61, 43], [171, 175], [175, 199], [199, 171], [81, 82], [82, 38], [38, 81], [53, 46], [46, 225], [225, 53], [144, 163], [163, 110], [110, 144], [52, 65], [65, 66], [66, 52], [229, 228], [228, 117], [117, 229], [34, 127], [127, 234], [234, 34], [107, 108], [108, 69], [69, 107], [109, 108], [108, 151], [151, 109], [48, 64], [64, 235], [235, 48], [62, 78], [78, 191], [191, 62], [129, 209], [209, 126], [126, 129], [111, 35], [35, 143], [143, 111], [117, 123], [123, 50], [50, 117], [222, 65], [65, 52], [52, 222], [19, 125], [125, 141], [141, 19], [221, 55], [55, 65], [65, 221], [3, 195], [195, 197], [197, 3], [25, 7], [7, 33], [33, 25], [220, 237], [237, 44], [44, 220], [70, 71], [71, 139], [139, 70], [122, 193], [193, 245], [245, 122], [247, 130], [130, 33], [33, 247], [71, 21], [21, 162], [162, 71], [170, 169], [169, 150], [150, 170], [188, 174], [174, 196], [196, 188], [216, 186], [186, 92], [92, 216], [2, 97], [97, 167], [167, 2], [141, 125], [125, 241], [241, 141], [164, 167], [167, 37], [37, 164], [72, 38], [38, 12], [12, 72], [38, 82], [82, 13], [13, 38], [63, 68], [68, 71], [71, 63], [226, 35], [35, 111], [111, 226], [101, 50], [50, 205], [205, 101], [206, 92], [92, 165], [165, 206], [209, 198], [198, 217], [217, 209], [165, 167], [167, 97], [97, 165], [220, 115], [115, 218], [218, 220], [133, 112], [112, 243], [243, 133], [239, 238], [238, 241], [241, 239], [214, 135], [135, 169], [169, 214], [190, 173], [173, 133], [133, 190], [171, 208], [208, 32], [32, 171], [125, 44], [44, 237], [237, 125], [86, 87], [87, 178], [178, 86], [85, 86], [86, 179], [179, 85], [84, 85], [85, 180], [180, 84], [83, 84], [84, 181], [181, 83], [201, 83], [83, 182], [182, 201], [137, 93], [93, 132], [132, 137], [76, 62], [62, 183], [183, 76], [61, 76], [76, 184], [184, 61], [57, 61], [61, 185], [185, 57], [212, 57], [57, 186], [186, 212], [214, 207], [207, 187], [187, 214], [34, 143], [143, 156], [156, 34], [79, 239], [239, 237], [237, 79], [123, 137], [137, 177], [177, 123], [44, 1], [1, 4], [4, 44], [201, 194], [194, 32], [32, 201], [64, 102], [102, 129], [129, 64], [213, 215], [215, 138], [138, 213], [59, 166], [166, 219], [219, 59], [242, 99], [99, 97], [97, 242], [2, 94], [94, 141], [141, 2], [75, 59], [59, 235], [235, 75], [24, 110], [110, 228], [228, 24], [25, 130], [130, 226], [226, 25], [23, 24], [24, 229], [229, 23], [22, 23], [23, 230], [230, 22], [26, 22], [22, 231], [231, 26], [112, 26], [26, 232], [232, 112], [189, 190], [190, 243], [243, 189], [221, 56], [56, 190], [190, 221], [28, 56], [56, 221], [221, 28], [27, 28], [28, 222], [222, 27], [29, 27], [27, 223], [223, 29], [30, 29], [29, 224], [224, 30], [247, 30], [30, 225], [225, 247], [238, 79], [79, 20], [20, 238], [166, 59], [59, 75], [75, 166], [60, 75], [75, 240], [240, 60], [147, 177], [177, 215], [215, 147], [20, 79], [79, 166], [166, 20], [187, 147], [147, 213], [213, 187], [112, 233], [233, 244], [244, 112], [233, 128], [128, 245], [245, 233], [128, 114], [114, 188], [188, 128], [114, 217], [217, 174], [174, 114], [131, 115], [115, 220], [220, 131], [217, 198], [198, 236], [236, 217], [198, 131], [131, 134], [134, 198], [177, 132], [132, 58], [58, 177], [143, 35], [35, 124], [124, 143], [110, 163], [163, 7], [7, 110], [228, 110], [110, 25], [25, 228], [356, 389], [389, 368], [368, 356], [11, 302], [302, 267], [267, 11], [452, 350], [350, 349], [349, 452], [302, 303], [303, 269], [269, 302], [357, 343], [343, 277], [277, 357], [452, 453], [453, 357], [357, 452], [333, 332], [332, 297], [297, 333], [175, 152], [152, 377], [377, 175], [347, 348], [348, 330], [330, 347], [303, 304], [304, 270], [270, 303], [9, 336], [336, 337], [337, 9], [278, 279], [279, 360], [360, 278], [418, 262], [262, 431], [431, 418], [304, 408], [408, 409], [409, 304], [310, 415], [415, 407], [407, 310], [270, 409], [409, 410], [410, 270], [450, 348], [348, 347], [347, 450], [422, 430], [430, 434], [434, 422], [313, 314], [314, 17], [17, 313], [306, 307], [307, 375], [375, 306], [387, 388], [388, 260], [260, 387], [286, 414], [414, 398], [398, 286], [335, 406], [406, 418], [418, 335], [364, 367], [367, 416], [416, 364], [423, 358], [358, 327], [327, 423], [251, 284], [284, 298], [298, 251], [281, 5], [5, 4], [4, 281], [373, 374], [374, 253], [253, 373], [307, 320], [320, 321], [321, 307], [425, 427], [427, 411], [411, 425], [421, 313], [313, 18], [18, 421], [321, 405], [405, 406], [406, 321], [320, 404], [404, 405], [405, 320], [315, 16], [16, 17], [17, 315], [426, 425], [425, 266], [266, 426], [377, 400], [400, 369], [369, 377], [322, 391], [391, 269], [269, 322], [417, 465], [465, 464], [464, 417], [386, 257], [257, 258], [258, 386], [466, 260], [260, 388], [388, 466], [456, 399], [399, 419], [419, 456], [284, 332], [332, 333], [333, 284], [417, 285], [285, 8], [8, 417], [346, 340], [340, 261], [261, 346], [413, 441], [441, 285], [285, 413], [327, 460], [460, 328], [328, 327], [355, 371], [371, 329], [329, 355], [392, 439], [439, 438], [438, 392], [382, 341], [341, 256], [256, 382], [429, 420], [420, 360], [360, 429], [364, 394], [394, 379], [379, 364], [277, 343], [343, 437], [437, 277], [443, 444], [444, 283], [283, 443], [275, 440], [440, 363], [363, 275], [431, 262], [262, 369], [369, 431], [297, 338], [338, 337], [337, 297], [273, 375], [375, 321], [321, 273], [450, 451], [451, 349], [349, 450], [446, 342], [342, 467], [467, 446], [293, 334], [334, 282], [282, 293], [458, 461], [461, 462], [462, 458], [276, 353], [353, 383], [383, 276], [308, 324], [324, 325], [325, 308], [276, 300], [300, 293], [293, 276], [372, 345], [345, 447], [447, 372], [352, 345], [345, 340], [340, 352], [274, 1], [1, 19], [19, 274], [456, 248], [248, 281], [281, 456], [436, 427], [427, 425], [425, 436], [381, 256], [256, 252], [252, 381], [269, 391], [391, 393], [393, 269], [200, 199], [199, 428], [428, 200], [266, 330], [330, 329], [329, 266], [287, 273], [273, 422], [422, 287], [250, 462], [462, 328], [328, 250], [258, 286], [286, 384], [384, 258], [265, 353], [353, 342], [342, 265], [387, 259], [259, 257], [257, 387], [424, 431], [431, 430], [430, 424], [342, 353], [353, 276], [276, 342], [273, 335], [335, 424], [424, 273], [292, 325], [325, 307], [307, 292], [366, 447], [447, 345], [345, 366], [271, 303], [303, 302], [302, 271], [423, 266], [266, 371], [371, 423], [294, 455], [455, 460], [460, 294], [279, 278], [278, 294], [294, 279], [271, 272], [272, 304], [304, 271], [432, 434], [434, 427], [427, 432], [272, 407], [407, 408], [408, 272], [394, 430], [430, 431], [431, 394], [395, 369], [369, 400], [400, 395], [334, 333], [333, 299], [299, 334], [351, 417], [417, 168], [168, 351], [352, 280], [280, 411], [411, 352], [325, 319], [319, 320], [320, 325], [295, 296], [296, 336], [336, 295], [319, 403], [403, 404], [404, 319], [330, 348], [348, 349], [349, 330], [293, 298], [298, 333], [333, 293], [323, 454], [454, 447], [447, 323], [15, 16], [16, 315], [315, 15], [358, 429], [429, 279], [279, 358], [14, 15], [15, 316], [316, 14], [285, 336], [336, 9], [9, 285], [329, 349], [349, 350], [350, 329], [374, 380], [380, 252], [252, 374], [318, 402], [402, 403], [403, 318], [6, 197], [197, 419], [419, 6], [318, 319], [319, 325], [325, 318], [367, 364], [364, 365], [365, 367], [435, 367], [367, 397], [397, 435], [344, 438], [438, 439], [439, 344], [272, 271], [271, 311], [311, 272], [195, 5], [5, 281], [281, 195], [273, 287], [287, 291], [291, 273], [396, 428], [428, 199], [199, 396], [311, 271], [271, 268], [268, 311], [283, 444], [444, 445], [445, 283], [373, 254], [254, 339], [339, 373], [282, 334], [334, 296], [296, 282], [449, 347], [347, 346], [346, 449], [264, 447], [447, 454], [454, 264], [336, 296], [296, 299], [299, 336], [338, 10], [10, 151], [151, 338], [278, 439], [439, 455], [455, 278], [292, 407], [407, 415], [415, 292], [358, 371], [371, 355], [355, 358], [340, 345], [345, 372], [372, 340], [346, 347], [347, 280], [280, 346], [442, 443], [443, 282], [282, 442], [19, 94], [94, 370], [370, 19], [441, 442], [442, 295], [295, 441], [248, 419], [419, 197], [197, 248], [263, 255], [255, 359], [359, 263], [440, 275], [275, 274], [274, 440], [300, 383], [383, 368], [368, 300], [351, 412], [412, 465], [465, 351], [263, 467], [467, 466], [466, 263], [301, 368], [368, 389], [389, 301], [395, 378], [378, 379], [379, 395], [412, 351], [351, 419], [419, 412], [436, 426], [426, 322], [322, 436], [2, 164], [164, 393], [393, 2], [370, 462], [462, 461], [461, 370], [164, 0], [0, 267], [267, 164], [302, 11], [11, 12], [12, 302], [268, 12], [12, 13], [13, 268], [293, 300], [300, 301], [301, 293], [446, 261], [261, 340], [340, 446], [330, 266], [266, 425], [425, 330], [426, 423], [423, 391], [391, 426], [429, 355], [355, 437], [437, 429], [391, 327], [327, 326], [326, 391], [440, 457], [457, 438], [438, 440], [341, 382], [382, 362], [362, 341], [459, 457], [457, 461], [461, 459], [434, 430], [430, 394], [394, 434], [414, 463], [463, 362], [362, 414], [396, 369], [369, 262], [262, 396], [354, 461], [461, 457], [457, 354], [316, 403], [403, 402], [402, 316], [315, 404], [404, 403], [403, 315], [314, 405], [405, 404], [404, 314], [313, 406], [406, 405], [405, 313], [421, 418], [418, 406], [406, 421], [366, 401], [401, 361], [361, 366], [306, 408], [408, 407], [407, 306], [291, 409], [409, 408], [408, 291], [287, 410], [410, 409], [409, 287], [432, 436], [436, 410], [410, 432], [434, 416], [416, 411], [411, 434], [264, 368], [368, 383], [383, 264], [309, 438], [438, 457], [457, 309], [352, 376], [376, 401], [401, 352], [274, 275], [275, 4], [4, 274], [421, 428], [428, 262], [262, 421], [294, 327], [327, 358], [358, 294], [433, 416], [416, 367], [367, 433], [289, 455], [455, 439], [439, 289], [462, 370], [370, 326], [326, 462], [2, 326], [326, 370], [370, 2], [305, 460], [460, 455], [455, 305], [254, 449], [449, 448], [448, 254], [255, 261], [261, 446], [446, 255], [253, 450], [450, 449], [449, 253], [252, 451], [451, 450], [450, 252], [256, 452], [452, 451], [451, 256], [341, 453], [453, 452], [452, 341], [413, 464], [464, 463], [463, 413], [441, 413], [413, 414], [414, 441], [258, 442], [442, 441], [441, 258], [257, 443], [443, 442], [442, 257], [259, 444], [444, 443], [443, 259], [260, 445], [445, 444], [444, 260], [467, 342], [342, 445], [445, 467], [459, 458], [458, 250], [250, 459], [289, 392], [392, 290], [290, 289], [290, 328], [328, 460], [460, 290], [376, 433], [433, 435], [435, 376], [250, 290], [290, 392], [392, 250], [411, 416], [416, 433], [433, 411], [341, 463], [463, 464], [464, 341], [453, 464], [464, 465], [465, 453], [357, 465], [465, 412], [412, 357], [343, 412], [412, 399], [399, 343], [360, 363], [363, 440], [440, 360], [437, 399], [399, 456], [456, 437], [420, 456], [456, 363], [363, 420], [401, 435], [435, 288], [288, 401], [372, 383], [383, 353], [353, 372], [339, 255], [255, 249], [249, 339], [448, 261], [261, 255], [255, 448], [133, 243], [243, 190], [190, 133], [133, 155], [155, 112], [112, 133], [33, 246], [246, 247], [247, 33], [33, 130], [130, 25], [25, 33], [398, 384], [384, 286], [286, 398], [362, 398], [398, 414], [414, 362], [362, 463], [463, 341], [341, 362], [263, 359], [359, 467], [467, 263], [263, 249], [249, 255], [255, 263], [466, 467], [467, 260], [260, 466], [75, 60], [60, 166], [166, 75], [238, 239], [239, 79], [79, 238], [162, 127], [127, 139], [139, 162], [72, 11], [11, 37], [37, 72], [121, 232], [232, 120], [120, 121], [73, 72], [72, 39], [39, 73], [114, 128], [128, 47], [47, 114], [233, 232], [232, 128], [128, 233], [103, 104], [104, 67], [67, 103], [152, 175], [175, 148], [148, 152], [119, 118], [118, 101], [101, 119], [74, 73], [73, 40], [40, 74], [107, 9], [9, 108], [108, 107], [49, 48], [48, 131], [131, 49], [32, 194], [194, 211], [211, 32], [184, 74], [74, 185], [185, 184], [191, 80], [80, 183], [183, 191], [185, 40], [40, 186], [186, 185], [119, 230], [230, 118], [118, 119], [210, 202], [202, 214], [214, 210], [84, 83], [83, 17], [17, 84], [77, 76], [76, 146], [146, 77], [161, 160], [160, 30], [30, 161], [190, 56], [56, 173], [173, 190], [182, 106], [106, 194], [194, 182], [138, 135], [135, 192], [192, 138], [129, 203], [203, 98], [98, 129], [54, 21], [21, 68], [68, 54], [5, 51], [51, 4], [4, 5], [145, 144], [144, 23], [23, 145], [90, 77], [77, 91], [91, 90], [207, 205], [205, 187], [187, 207], [83, 201], [201, 18], [18, 83], [181, 91], [91, 182], [182, 181], [180, 90], [90, 181], [181, 180], [16, 85], [85, 17], [17, 16], [205, 206], [206, 36], [36, 205], [176, 148], [148, 140], [140, 176], [165, 92], [92, 39], [39, 165], [245, 193], [193, 244], [244, 245], [27, 159], [159, 28], [28, 27], [30, 247], [247, 161], [161, 30], [174, 236], [236, 196], [196, 174], [103, 54], [54, 104], [104, 103], [55, 193], [193, 8], [8, 55], [111, 117], [117, 31], [31, 111], [221, 189], [189, 55], [55, 221], [240, 98], [98, 99], [99, 240], [142, 126], [126, 100], [100, 142], [219, 166], [166, 218], [218, 219], [112, 155], [155, 26], [26, 112], [198, 209], [209, 131], [131, 198], [169, 135], [135, 150], [150, 169], [114, 47], [47, 217], [217, 114], [224, 223], [223, 53], [53, 224], [220, 45], [45, 134], [134, 220], [32, 211], [211, 140], [140, 32], [109, 67], [67, 108], [108, 109], [146, 43], [43, 91], [91, 146], [231, 230], [230, 120], [120, 231], [113, 226], [226, 247], [247, 113], [105, 63], [63, 52], [52, 105], [241, 238], [238, 242], [242, 241], [124, 46], [46, 156], [156, 124], [95, 78], [78, 96], [96, 95], [70, 46], [46, 63], [63, 70], [116, 143], [143, 227], [227, 116], [116, 123], [123, 111], [111, 116], [1, 44], [44, 19], [19, 1], [3, 236], [236, 51], [51, 3], [207, 216], [216, 205], [205, 207], [26, 154], [154, 22], [22, 26], [165, 39], [39, 167], [167, 165], [199, 200], [200, 208], [208, 199], [101, 36], [36, 100], [100, 101], [43, 57], [57, 202], [202, 43], [242, 20], [20, 99], [99, 242], [56, 28], [28, 157], [157, 56], [124, 35], [35, 113], [113, 124], [29, 160], [160, 27], [27, 29], [211, 204], [204, 210], [210, 211], [124, 113], [113, 46], [46, 124], [106, 43], [43, 204], [204, 106], [96, 62], [62, 77], [77, 96], [227, 137], [137, 116], [116, 227], [73, 41], [41, 72], [72, 73], [36, 203], [203, 142], [142, 36], [235, 64], [64, 240], [240, 235], [48, 49], [49, 64], [64, 48], [42, 41], [41, 74], [74, 42], [214, 212], [212, 207], [207, 214], [183, 42], [42, 184], [184, 183], [210, 169], [169, 211], [211, 210], [140, 170], [170, 176], [176, 140], [104, 105], [105, 69], [69, 104], [193, 122], [122, 168], [168, 193], [50, 123], [123, 187], [187, 50], [89, 96], [96, 90], [90, 89], [66, 65], [65, 107], [107, 66], [179, 89], [89, 180], [180, 179], [119, 101], [101, 120], [120, 119], [68, 63], [63, 104], [104, 68], [234, 93], [93, 227], [227, 234], [16, 15], [15, 85], [85, 16], [209, 129], [129, 49], [49, 209], [15, 14], [14, 86], [86, 15], [107, 55], [55, 9], [9, 107], [120, 100], [100, 121], [121, 120], [153, 145], [145, 22], [22, 153], [178, 88], [88, 179], [179, 178], [197, 6], [6, 196], [196, 197], [89, 88], [88, 96], [96, 89], [135, 138], [138, 136], [136, 135], [138, 215], [215, 172], [172, 138], [218, 115], [115, 219], [219, 218], [41, 42], [42, 81], [81, 41], [5, 195], [195, 51], [51, 5], [57, 43], [43, 61], [61, 57], [208, 171], [171, 199], [199, 208], [41, 81], [81, 38], [38, 41], [224, 53], [53, 225], [225, 224], [24, 144], [144, 110], [110, 24], [105, 52], [52, 66], [66, 105], [118, 229], [229, 117], [117, 118], [227, 34], [34, 234], [234, 227], [66, 107], [107, 69], [69, 66], [10, 109], [109, 151], [151, 10], [219, 48], [48, 235], [235, 219], [183, 62], [62, 191], [191, 183], [142, 129], [129, 126], [126, 142], [116, 111], [111, 143], [143, 116], [118, 117], [117, 50], [50, 118], [223, 222], [222, 52], [52, 223], [94, 19], [19, 141], [141, 94], [222, 221], [221, 65], [65, 222], [196, 3], [3, 197], [197, 196], [45, 220], [220, 44], [44, 45], [156, 70], [70, 139], [139, 156], [188, 122], [122, 245], [245, 188], [139, 71], [71, 162], [162, 139], [149, 170], [170, 150], [150, 149], [122, 188], [188, 196], [196, 122], [206, 216], [216, 92], [92, 206], [164, 2], [2, 167], [167, 164], [242, 141], [141, 241], [241, 242], [0, 164], [164, 37], [37, 0], [11, 72], [72, 12], [12, 11], [12, 38], [38, 13], [13, 12], [70, 63], [63, 71], [71, 70], [31, 226], [226, 111], [111, 31], [36, 101], [101, 205], [205, 36], [203, 206], [206, 165], [165, 203], [126, 209], [209, 217], [217, 126], [98, 165], [165, 97], [97, 98], [237, 220], [220, 218], [218, 237], [237, 239], [239, 241], [241, 237], [210, 214], [214, 169], [169, 210], [140, 171], [171, 32], [32, 140], [241, 125], [125, 237], [237, 241], [179, 86], [86, 178], [178, 179], [180, 85], [85, 179], [179, 180], [181, 84], [84, 180], [180, 181], [182, 83], [83, 181], [181, 182], [194, 201], [201, 182], [182, 194], [177, 137], [137, 132], [132, 177], [184, 76], [76, 183], [183, 184], [185, 61], [61, 184], [184, 185], [186, 57], [57, 185], [185, 186], [216, 212], [212, 186], [186, 216], [192, 214], [214, 187], [187, 192], [139, 34], [34, 156], [156, 139], [218, 79], [79, 237], [237, 218], [147, 123], [123, 177], [177, 147], [45, 44], [44, 4], [4, 45], [208, 201], [201, 32], [32, 208], [98, 64], [64, 129], [129, 98], [192, 213], [213, 138], [138, 192], [235, 59], [59, 219], [219, 235], [141, 242], [242, 97], [97, 141], [97, 2], [2, 141], [141, 97], [240, 75], [75, 235], [235, 240], [229, 24], [24, 228], [228, 229], [31, 25], [25, 226], [226, 31], [230, 23], [23, 229], [229, 230], [231, 22], [22, 230], [230, 231], [232, 26], [26, 231], [231, 232], [233, 112], [112, 232], [232, 233], [244, 189], [189, 243], [243, 244], [189, 221], [221, 190], [190, 189], [222, 28], [28, 221], [221, 222], [223, 27], [27, 222], [222, 223], [224, 29], [29, 223], [223, 224], [225, 30], [30, 224], [224, 225], [113, 247], [247, 225], [225, 113], [99, 60], [60, 240], [240, 99], [213, 147], [147, 215], [215, 213], [60, 20], [20, 166], [166, 60], [192, 187], [187, 213], [213, 192], [243, 112], [112, 244], [244, 243], [244, 233], [233, 245], [245, 244], [245, 128], [128, 188], [188, 245], [188, 114], [114, 174], [174, 188], [134, 131], [131, 220], [220, 134], [174, 217], [217, 236], [236, 174], [236, 198], [198, 134], [134, 236], [215, 177], [177, 58], [58, 215], [156, 143], [143, 124], [124, 156], [25, 110], [110, 7], [7, 25], [31, 228], [228, 25], [25, 31], [264, 356], [356, 368], [368, 264], [0, 11], [11, 267], [267, 0], [451, 452], [452, 349], [349, 451], [267, 302], [302, 269], [269, 267], [350, 357], [357, 277], [277, 350], [350, 452], [452, 357], [357, 350], [299, 333], [333, 297], [297, 299], [396, 175], [175, 377], [377, 396], [280, 347], [347, 330], [330, 280], [269, 303], [303, 270], [270, 269], [151, 9], [9, 337], [337, 151], [344, 278], [278, 360], [360, 344], [424, 418], [418, 431], [431, 424], [270, 304], [304, 409], [409, 270], [272, 310], [310, 407], [407, 272], [322, 270], [270, 410], [410, 322], [449, 450], [450, 347], [347, 449], [432, 422], [422, 434], [434, 432], [18, 313], [313, 17], [17, 18], [291, 306], [306, 375], [375, 291], [259, 387], [387, 260], [260, 259], [424, 335], [335, 418], [418, 424], [434, 364], [364, 416], [416, 434], [391, 423], [423, 327], [327, 391], [301, 251], [251, 298], [298, 301], [275, 281], [281, 4], [4, 275], [254, 373], [373, 253], [253, 254], [375, 307], [307, 321], [321, 375], [280, 425], [425, 411], [411, 280], [200, 421], [421, 18], [18, 200], [335, 321], [321, 406], [406, 335], [321, 320], [320, 405], [405, 321], [314, 315], [315, 17], [17, 314], [423, 426], [426, 266], [266, 423], [396, 377], [377, 369], [369, 396], [270, 322], [322, 269], [269, 270], [413, 417], [417, 464], [464, 413], [385, 386], [386, 258], [258, 385], [248, 456], [456, 419], [419, 248], [298, 284], [284, 333], [333, 298], [168, 417], [417, 8], [8, 168], [448, 346], [346, 261], [261, 448], [417, 413], [413, 285], [285, 417], [326, 327], [327, 328], [328, 326], [277, 355], [355, 329], [329, 277], [309, 392], [392, 438], [438, 309], [381, 382], [382, 256], [256, 381], [279, 429], [429, 360], [360, 279], [365, 364], [364, 379], [379, 365], [355, 277], [277, 437], [437, 355], [282, 443], [443, 283], [283, 282], [281, 275], [275, 363], [363, 281], [395, 431], [431, 369], [369, 395], [299, 297], [297, 337], [337, 299], [335, 273], [273, 321], [321, 335], [348, 450], [450, 349], [349, 348], [359, 446], [446, 467], [467, 359], [283, 293], [293, 282], [282, 283], [250, 458], [458, 462], [462, 250], [300, 276], [276, 383], [383, 300], [292, 308], [308, 325], [325, 292], [283, 276], [276, 293], [293, 283], [264, 372], [372, 447], [447, 264], [346, 352], [352, 340], [340, 346], [354, 274], [274, 19], [19, 354], [363, 456], [456, 281], [281, 363], [426, 436], [436, 425], [425, 426], [380, 381], [381, 252], [252, 380], [267, 269], [269, 393], [393, 267], [421, 200], [200, 428], [428, 421], [371, 266], [266, 329], [329, 371], [432, 287], [287, 422], [422, 432], [290, 250], [250, 328], [328, 290], [385, 258], [258, 384], [384, 385], [446, 265], [265, 342], [342, 446], [386, 387], [387, 257], [257, 386], [422, 424], [424, 430], [430, 422], [445, 342], [342, 276], [276, 445], [422, 273], [273, 424], [424, 422], [306, 292], [292, 307], [307, 306], [352, 366], [366, 345], [345, 352], [268, 271], [271, 302], [302, 268], [358, 423], [423, 371], [371, 358], [327, 294], [294, 460], [460, 327], [331, 279], [279, 294], [294, 331], [303, 271], [271, 304], [304, 303], [436, 432], [432, 427], [427, 436], [304, 272], [272, 408], [408, 304], [395, 394], [394, 431], [431, 395], [378, 395], [395, 400], [400, 378], [296, 334], [334, 299], [299, 296], [6, 351], [351, 168], [168, 6], [376, 352], [352, 411], [411, 376], [307, 325], [325, 320], [320, 307], [285, 295], [295, 336], [336, 285], [320, 319], [319, 404], [404, 320], [329, 330], [330, 349], [349, 329], [334, 293], [293, 333], [333, 334], [366, 323], [323, 447], [447, 366], [316, 15], [15, 315], [315, 316], [331, 358], [358, 279], [279, 331], [317, 14], [14, 316], [316, 317], [8, 285], [285, 9], [9, 8], [277, 329], [329, 350], [350, 277], [253, 374], [374, 252], [252, 253], [319, 318], [318, 403], [403, 319], [351, 6], [6, 419], [419, 351], [324, 318], [318, 325], [325, 324], [397, 367], [367, 365], [365, 397], [288, 435], [435, 397], [397, 288], [278, 344], [344, 439], [439, 278], [310, 272], [272, 311], [311, 310], [248, 195], [195, 281], [281, 248], [375, 273], [273, 291], [291, 375], [175, 396], [396, 199], [199, 175], [312, 311], [311, 268], [268, 312], [276, 283], [283, 445], [445, 276], [390, 373], [373, 339], [339, 390], [295, 282], [282, 296], [296, 295], [448, 449], [449, 346], [346, 448], [356, 264], [264, 454], [454, 356], [337, 336], [336, 299], [299, 337], [337, 338], [338, 151], [151, 337], [294, 278], [278, 455], [455, 294], [308, 292], [292, 415], [415, 308], [429, 358], [358, 355], [355, 429], [265, 340], [340, 372], [372, 265], [352, 346], [346, 280], [280, 352], [295, 442], [442, 282], [282, 295], [354, 19], [19, 370], [370, 354], [285, 441], [441, 295], [295, 285], [195, 248], [248, 197], [197, 195], [457, 440], [440, 274], [274, 457], [301, 300], [300, 368], [368, 301], [417, 351], [351, 465], [465, 417], [251, 301], [301, 389], [389, 251], [394, 395], [395, 379], [379, 394], [399, 412], [412, 419], [419, 399], [410, 436], [436, 322], [322, 410], [326, 2], [2, 393], [393, 326], [354, 370], [370, 461], [461, 354], [393, 164], [164, 267], [267, 393], [268, 302], [302, 12], [12, 268], [312, 268], [268, 13], [13, 312], [298, 293], [293, 301], [301, 298], [265, 446], [446, 340], [340, 265], [280, 330], [330, 425], [425, 280], [322, 426], [426, 391], [391, 322], [420, 429], [429, 437], [437, 420], [393, 391], [391, 326], [326, 393], [344, 440], [440, 438], [438, 344], [458, 459], [459, 461], [461, 458], [364, 434], [434, 394], [394, 364], [428, 396], [396, 262], [262, 428], [274, 354], [354, 457], [457, 274], [317, 316], [316, 402], [402, 317], [316, 315], [315, 403], [403, 316], [315, 314], [314, 404], [404, 315], [314, 313], [313, 405], [405, 314], [313, 421], [421, 406], [406, 313], [323, 366], [366, 361], [361, 323], [292, 306], [306, 407], [407, 292], [306, 291], [291, 408], [408, 306], [291, 287], [287, 409], [409, 291], [287, 432], [432, 410], [410, 287], [427, 434], [434, 411], [411, 427], [372, 264], [264, 383], [383, 372], [459, 309], [309, 457], [457, 459], [366, 352], [352, 401], [401, 366], [1, 274], [274, 4], [4, 1], [418, 421], [421, 262], [262, 418], [331, 294], [294, 358], [358, 331], [435, 433], [433, 367], [367, 435], [392, 289], [289, 439], [439, 392], [328, 462], [462, 326], [326, 328], [94, 2], [2, 370], [370, 94], [289, 305], [305, 455], [455, 289], [339, 254], [254, 448], [448, 339], [359, 255], [255, 446], [446, 359], [254, 253], [253, 449], [449, 254], [253, 252], [252, 450], [450, 253], [252, 256], [256, 451], [451, 252], [256, 341], [341, 452], [452, 256], [414, 413], [413, 463], [463, 414], [286, 441], [441, 414], [414, 286], [286, 258], [258, 441], [441, 286], [258, 257], [257, 442], [442, 258], [257, 259], [259, 443], [443, 257], [259, 260], [260, 444], [444, 259], [260, 467], [467, 445], [445, 260], [309, 459], [459, 250], [250, 309], [305, 289], [289, 290], [290, 305], [305, 290], [290, 460], [460, 305], [401, 376], [376, 435], [435, 401], [309, 250], [250, 392], [392, 309], [376, 411], [411, 433], [433, 376], [453, 341], [341, 464], [464, 453], [357, 453], [453, 465], [465, 357], [343, 357], [357, 412], [412, 343], [437, 343], [343, 399], [399, 437], [344, 360], [360, 440], [440, 344], [420, 437], [437, 456], [456, 420], [360, 420], [420, 363], [363, 360], [361, 401], [401, 288], [288, 361], [265, 372], [372, 353], [353, 265], [390, 339], [339, 249], [249, 390], [339, 448], [448, 255], [255, 339]);
  function cc(t2) {
    t2.l = { faceLandmarks: [], faceBlendshapes: [], facialTransformationMatrixes: [] };
  }
  var lc = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "image_in", "norm_rect", false), this.l = { faceLandmarks: [], faceBlendshapes: [], facialTransformationMatrixes: [] }, this.outputFacialTransformationMatrixes = this.outputFaceBlendshapes = false, Tr(t2 = this.i = new Zo(), 0, 1, e2 = new Ho()), this.A = new Jo(), Tr(this.i, 0, 3, this.A), this.o = new Xo(), Tr(this.i, 0, 2, this.o), Rr(this.o, 4, 1), Or(this.o, 2, 0.5), Or(this.A, 2, 0.5), Or(this.i, 4, 0.5);
    }
    D() {
      return "FaceLandmarker";
    }
    get baseOptions() {
      return yr(this.i, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.i, 0, 1, t2);
    }
    C(t2) {
      return "numFaces" in t2 && Rr(this.o, 4, t2.numFaces ?? 1), "minFaceDetectionConfidence" in t2 && Or(this.o, 2, t2.minFaceDetectionConfidence ?? 0.5), "minTrackingConfidence" in t2 && Or(this.i, 4, t2.minTrackingConfidence ?? 0.5), "minFacePresenceConfidence" in t2 && Or(this.A, 2, t2.minFacePresenceConfidence ?? 0.5), "outputFaceBlendshapes" in t2 && (this.outputFaceBlendshapes = !!t2.outputFaceBlendshapes), "outputFacialTransformationMatrixes" in t2 && (this.outputFacialTransformationMatrixes = !!t2.outputFacialTransformationMatrixes), this.u(t2);
    }
    G(t2, e2) {
      return cc(this), Yu(this, t2, e2), this.l;
    }
    H(t2, e2, r2) {
      return cc(this), qu(this, t2, r2, e2), this.l;
    }
    v() {
      var t2 = new co();
      ho(t2, "image_in"), ho(t2, "norm_rect"), uo(t2, "face_landmarks");
      var e2 = new Zs();
      ni(e2, ta, this.i);
      var r2 = new no();
      Dr(r2, 2, "mediapipe.tasks.vision.face_landmarker.FaceLandmarkerGraph"), eo(r2, "IMAGE:image_in"), eo(r2, "NORM_RECT:norm_rect"), ro(r2, "NORM_LANDMARKS:face_landmarks"), r2.C(e2), ao(t2, r2), this.h.attachProtoVectorListener("face_landmarks", (t3, e3) => {
        for (let e4 of t3) t3 = ko(e4), this.l.faceLandmarks.push(Ha(t3));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("face_landmarks", (t3) => {
        Yh(this, t3);
      }), this.outputFaceBlendshapes && (uo(t2, "blendshapes"), ro(r2, "BLENDSHAPES:blendshapes"), this.h.attachProtoVectorListener("blendshapes", (t3, e3) => {
        if (this.outputFaceBlendshapes) for (let e4 of t3) t3 = vo(e4), this.l.faceBlendshapes.push(Ua(t3.h() ?? []));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("blendshapes", (t3) => {
        Yh(this, t3);
      })), this.outputFacialTransformationMatrixes && (uo(t2, "face_geometry"), ro(r2, "FACE_GEOMETRY:face_geometry"), this.h.attachProtoVectorListener("face_geometry", (t3, e3) => {
        if (this.outputFacialTransformationMatrixes) for (let e4 of t3) (t3 = yr(t3 = qo(e4), So, 2)) && this.l.facialTransformationMatrixes.push({ rows: xr(t3, 1) ?? 0 ?? 0, columns: xr(t3, 2) ?? 0 ?? 0, data: sr(t3, 3, Kt).slice() ?? [] });
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("face_geometry", (t3) => {
        Yh(this, t3);
      })), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  lc.prototype.detectForVideo = lc.prototype.H, lc.prototype.detect = lc.prototype.G, lc.prototype.setOptions = lc.prototype.C, lc.createFromModelPath = function(t2, e2) {
    return Xu(lc, t2, { baseOptions: { modelAssetPath: e2 } });
  }, lc.createFromModelBuffer = function(t2, e2) {
    return Xu(lc, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, lc.createFromOptions = function(t2, e2) {
    return Xu(lc, t2, e2);
  }, lc.FACE_LANDMARKS_LIPS = tc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LIPS", lc.FACE_LANDMARKS_LIPS), lc.FACE_LANDMARKS_LEFT_EYE = ec, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYE", lc.FACE_LANDMARKS_LEFT_EYE), lc.FACE_LANDMARKS_LEFT_EYEBROW = rc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW", lc.FACE_LANDMARKS_LEFT_EYEBROW), lc.FACE_LANDMARKS_LEFT_IRIS = nc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS", lc.FACE_LANDMARKS_LEFT_IRIS), lc.FACE_LANDMARKS_RIGHT_EYE = ic, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE", lc.FACE_LANDMARKS_RIGHT_EYE), lc.FACE_LANDMARKS_RIGHT_EYEBROW = sc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW", lc.FACE_LANDMARKS_RIGHT_EYEBROW), lc.FACE_LANDMARKS_RIGHT_IRIS = oc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS", lc.FACE_LANDMARKS_RIGHT_IRIS), lc.FACE_LANDMARKS_FACE_OVAL = ac, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_FACE_OVAL", lc.FACE_LANDMARKS_FACE_OVAL), lc.FACE_LANDMARKS_CONTOURS = hc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_CONTOURS", lc.FACE_LANDMARKS_CONTOURS), lc.FACE_LANDMARKS_TESSELATION = uc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_TESSELATION", lc.FACE_LANDMARKS_TESSELATION);
  var dc = Hu([0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]);
  function fc(t2) {
    t2.gestures = [], t2.landmarks = [], t2.worldLandmarks = [], t2.handedness = [];
  }
  function pc(t2) {
    return 0 === t2.gestures.length ? { gestures: [], landmarks: [], worldLandmarks: [], handedness: [], handednesses: [] } : { gestures: t2.gestures, landmarks: t2.landmarks, worldLandmarks: t2.worldLandmarks, handedness: t2.handedness, handednesses: t2.handedness };
  }
  function mc(t2, e2 = true) {
    var r2 = [];
    for (let i2 of t2) {
      var n2 = vo(i2);
      t2 = [];
      for (let r3 of n2.h()) n2 = e2 && null != xr(r3, 1) ? xr(r3, 1) ?? 0 : -1, t2.push({ score: Fr(r3, 2) ?? 0, index: n2, categoryName: de(Qe(r3, 3)) ?? "" ?? "", displayName: de(Qe(r3, 4)) ?? "" ?? "" });
      r2.push(t2);
    }
    return r2;
  }
  var gc = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "image_in", "norm_rect", false), this.gestures = [], this.landmarks = [], this.worldLandmarks = [], this.handedness = [], Tr(t2 = this.l = new aa(), 0, 1, e2 = new Ho()), this.o = new oa(), Tr(this.l, 0, 2, this.o), this.G = new sa(), Tr(this.o, 0, 3, this.G), this.A = new ia(), Tr(this.o, 0, 2, this.A), this.i = new na(), Tr(this.l, 0, 3, this.i), Or(this.A, 2, 0.5), Or(this.o, 4, 0.5), Or(this.G, 2, 0.5);
    }
    D() {
      return "GestureRecognizer";
    }
    get baseOptions() {
      return yr(this.l, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.l, 0, 1, t2);
    }
    C(t2) {
      if (Rr(this.A, 3, t2.numHands ?? 1), "minHandDetectionConfidence" in t2 && Or(this.A, 2, t2.minHandDetectionConfidence ?? 0.5), "minTrackingConfidence" in t2 && Or(this.o, 4, t2.minTrackingConfidence ?? 0.5), "minHandPresenceConfidence" in t2 && Or(this.G, 2, t2.minHandPresenceConfidence ?? 0.5), t2.cannedGesturesClassifierOptions) {
        var e2 = new ea(), r2 = e2, n2 = Pa(t2.cannedGesturesClassifierOptions, yr(this.i, ea, 3)?.m());
        Tr(r2, 0, 2, n2), Tr(this.i, 0, 3, e2);
      } else void 0 === t2.cannedGesturesClassifierOptions && yr(this.i, ea, 3)?.h();
      return t2.customGesturesClassifierOptions ? (Tr(r2 = e2 = new ea(), 0, 2, n2 = Pa(t2.customGesturesClassifierOptions, yr(this.i, ea, 4)?.m())), Tr(this.i, 0, 4, e2)) : void 0 === t2.customGesturesClassifierOptions && yr(this.i, ea, 4)?.h(), this.u(t2);
    }
    H(t2, e2) {
      return fc(this), Yu(this, t2, e2), pc(this);
    }
    O(t2, e2, r2) {
      return fc(this), qu(this, t2, r2, e2), pc(this);
    }
    v() {
      var t2 = new co();
      ho(t2, "image_in"), ho(t2, "norm_rect"), uo(t2, "hand_gestures"), uo(t2, "hand_landmarks"), uo(t2, "world_hand_landmarks"), uo(t2, "handedness");
      var e2 = new Zs();
      ni(e2, da, this.l);
      var r2 = new no();
      Dr(r2, 2, "mediapipe.tasks.vision.gesture_recognizer.GestureRecognizerGraph"), eo(r2, "IMAGE:image_in"), eo(r2, "NORM_RECT:norm_rect"), ro(r2, "HAND_GESTURES:hand_gestures"), ro(r2, "LANDMARKS:hand_landmarks"), ro(r2, "WORLD_LANDMARKS:world_hand_landmarks"), ro(r2, "HANDEDNESS:handedness"), r2.C(e2), ao(t2, r2), this.h.attachProtoVectorListener("hand_landmarks", (t3, e3) => {
        for (let e4 of t3) t3 = ko(e4), this.landmarks.push(Ha(t3));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("hand_landmarks", (t3) => {
        Yh(this, t3);
      }), this.h.attachProtoVectorListener("world_hand_landmarks", (t3, e3) => {
        for (let e4 of t3) t3 = To(e4), this.worldLandmarks.push(Va(t3));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("world_hand_landmarks", (t3) => {
        Yh(this, t3);
      }), this.h.attachProtoVectorListener("hand_gestures", (t3, e3) => {
        this.gestures.push(...mc(t3, false)), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("hand_gestures", (t3) => {
        Yh(this, t3);
      }), this.h.attachProtoVectorListener("handedness", (t3, e3) => {
        this.handedness.push(...mc(t3)), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("handedness", (t3) => {
        Yh(this, t3);
      }), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  function vc(t2) {
    return { landmarks: t2.landmarks, worldLandmarks: t2.worldLandmarks, handednesses: t2.handedness, handedness: t2.handedness };
  }
  gc.prototype.recognizeForVideo = gc.prototype.O, gc.prototype.recognize = gc.prototype.H, gc.prototype.setOptions = gc.prototype.C, gc.createFromModelPath = function(t2, e2) {
    return Xu(gc, t2, { baseOptions: { modelAssetPath: e2 } });
  }, gc.createFromModelBuffer = function(t2, e2) {
    return Xu(gc, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, gc.createFromOptions = function(t2, e2) {
    return Xu(gc, t2, e2);
  }, gc.HAND_CONNECTIONS = dc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$gesture_recognizer$gesture_recognizer.GestureRecognizer.HAND_CONNECTIONS", gc.HAND_CONNECTIONS);
  var _c = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "image_in", "norm_rect", false), this.landmarks = [], this.worldLandmarks = [], this.handedness = [], Tr(t2 = this.i = new oa(), 0, 1, e2 = new Ho()), this.o = new sa(), Tr(this.i, 0, 3, this.o), this.l = new ia(), Tr(this.i, 0, 2, this.l), Rr(this.l, 3, 1), Or(this.l, 2, 0.5), Or(this.o, 2, 0.5), Or(this.i, 4, 0.5);
    }
    D() {
      return "HandLandmarker";
    }
    get baseOptions() {
      return yr(this.i, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.i, 0, 1, t2);
    }
    C(t2) {
      return "numHands" in t2 && Rr(this.l, 3, t2.numHands ?? 1), "minHandDetectionConfidence" in t2 && Or(this.l, 2, t2.minHandDetectionConfidence ?? 0.5), "minTrackingConfidence" in t2 && Or(this.i, 4, t2.minTrackingConfidence ?? 0.5), "minHandPresenceConfidence" in t2 && Or(this.o, 2, t2.minHandPresenceConfidence ?? 0.5), this.u(t2);
    }
    A(t2, e2) {
      return this.landmarks = [], this.worldLandmarks = [], this.handedness = [], Yu(this, t2, e2), vc(this);
    }
    G(t2, e2, r2) {
      return this.landmarks = [], this.worldLandmarks = [], this.handedness = [], qu(this, t2, r2, e2), vc(this);
    }
    v() {
      var t2 = new co();
      ho(t2, "image_in"), ho(t2, "norm_rect"), uo(t2, "hand_landmarks"), uo(t2, "world_hand_landmarks"), uo(t2, "handedness");
      var e2 = new Zs();
      ni(e2, fa, this.i);
      var r2 = new no();
      Dr(r2, 2, "mediapipe.tasks.vision.hand_landmarker.HandLandmarkerGraph"), eo(r2, "IMAGE:image_in"), eo(r2, "NORM_RECT:norm_rect"), ro(r2, "LANDMARKS:hand_landmarks"), ro(r2, "WORLD_LANDMARKS:world_hand_landmarks"), ro(r2, "HANDEDNESS:handedness"), r2.C(e2), ao(t2, r2), this.h.attachProtoVectorListener("hand_landmarks", (t3, e3) => {
        for (let e4 of t3) t3 = ko(e4), this.landmarks.push(Ha(t3));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("hand_landmarks", (t3) => {
        Yh(this, t3);
      }), this.h.attachProtoVectorListener("world_hand_landmarks", (t3, e3) => {
        for (let e4 of t3) t3 = To(e4), this.worldLandmarks.push(Va(t3));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("world_hand_landmarks", (t3) => {
        Yh(this, t3);
      }), this.h.attachProtoVectorListener("handedness", (t3, e3) => {
        var r3 = this.handedness, n2 = r3.push, i2 = [];
        for (let e4 of t3) {
          t3 = vo(e4);
          let r4 = [];
          for (let e5 of t3.h()) r4.push({ score: Fr(e5, 2) ?? 0, index: xr(e5, 1) ?? 0 ?? -1, categoryName: de(Qe(e5, 3)) ?? "" ?? "", displayName: de(Qe(e5, 4)) ?? "" ?? "" });
          i2.push(r4);
        }
        n2.call(r3, ...i2), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("handedness", (t3) => {
        Yh(this, t3);
      }), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  _c.prototype.detectForVideo = _c.prototype.G, _c.prototype.detect = _c.prototype.A, _c.prototype.setOptions = _c.prototype.C, _c.createFromModelPath = function(t2, e2) {
    return Xu(_c, t2, { baseOptions: { modelAssetPath: e2 } });
  }, _c.createFromModelBuffer = function(t2, e2) {
    return Xu(_c, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, _c.createFromOptions = function(t2, e2) {
    return Xu(_c, t2, e2);
  }, _c.HAND_CONNECTIONS = dc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$hand_landmarker$hand_landmarker.HandLandmarker.HAND_CONNECTIONS", _c.HAND_CONNECTIONS);
  var yc = Hu([0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8], [9, 10], [11, 12], [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19], [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20], [11, 23], [12, 24], [23, 24], [23, 25], [24, 26], [25, 27], [26, 28], [27, 29], [28, 30], [29, 31], [30, 32], [27, 31], [28, 32]);
  function Ec(t2) {
    t2.i = { faceLandmarks: [], faceBlendshapes: [], poseLandmarks: [], poseWorldLandmarks: [], poseSegmentationMasks: [], leftHandLandmarks: [], leftHandWorldLandmarks: [], rightHandLandmarks: [], rightHandWorldLandmarks: [] };
  }
  function wc(t2) {
    try {
      if (!t2.G) return t2.i;
      t2.G(t2.i);
    } finally {
      Zh(t2);
    }
  }
  function Ac(t2, e2) {
    t2 = ko(t2), e2.push(Ha(t2));
  }
  var Tc = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "input_frames_image", null, false), this.i = { faceLandmarks: [], faceBlendshapes: [], poseLandmarks: [], poseWorldLandmarks: [], poseSegmentationMasks: [], leftHandLandmarks: [], leftHandWorldLandmarks: [], rightHandLandmarks: [], rightHandWorldLandmarks: [] }, this.outputPoseSegmentationMasks = this.outputFaceBlendshapes = false, Tr(t2 = this.l = new va(), 0, 1, e2 = new Ho()), this.O = new sa(), Tr(this.l, 0, 2, this.O), this.ta = new pa(), Tr(this.l, 0, 3, this.ta), this.o = new Xo(), Tr(this.l, 0, 4, this.o), this.H = new Jo(), Tr(this.l, 0, 5, this.H), this.A = new ma(), Tr(this.l, 0, 6, this.A), this.W = new ga(), Tr(this.l, 0, 7, this.W), Or(this.o, 2, 0.5), Or(this.o, 3, 0.3), Or(this.H, 2, 0.5), Or(this.A, 2, 0.5), Or(this.A, 3, 0.3), Or(this.W, 2, 0.5), Or(this.O, 2, 0.5);
    }
    D() {
      return "HolisticLandmarker";
    }
    get baseOptions() {
      return yr(this.l, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.l, 0, 1, t2);
    }
    C(t2) {
      return "minFaceDetectionConfidence" in t2 && Or(this.o, 2, t2.minFaceDetectionConfidence ?? 0.5), "minFaceSuppressionThreshold" in t2 && Or(this.o, 3, t2.minFaceSuppressionThreshold ?? 0.3), "minFacePresenceConfidence" in t2 && Or(this.H, 2, t2.minFacePresenceConfidence ?? 0.5), "outputFaceBlendshapes" in t2 && (this.outputFaceBlendshapes = !!t2.outputFaceBlendshapes), "minPoseDetectionConfidence" in t2 && Or(this.A, 2, t2.minPoseDetectionConfidence ?? 0.5), "minPoseSuppressionThreshold" in t2 && Or(this.A, 3, t2.minPoseSuppressionThreshold ?? 0.3), "minPosePresenceConfidence" in t2 && Or(this.W, 2, t2.minPosePresenceConfidence ?? 0.5), "outputPoseSegmentationMasks" in t2 && (this.outputPoseSegmentationMasks = !!t2.outputPoseSegmentationMasks), "minHandLandmarksConfidence" in t2 && Or(this.O, 2, t2.minHandLandmarksConfidence ?? 0.5), this.u(t2);
    }
    ra(t2, e2, r2) {
      var n2 = "function" != typeof e2 ? e2 : {};
      return this.G = "function" == typeof e2 ? e2 : r2, Ec(this), Yu(this, t2, n2), wc(this);
    }
    sa(t2, e2, r2, n2) {
      var i2 = "function" != typeof r2 ? r2 : {};
      return this.G = "function" == typeof r2 ? r2 : n2, Ec(this), qu(this, t2, i2, e2), wc(this);
    }
    v() {
      var t2 = new co();
      ho(t2, "input_frames_image"), uo(t2, "pose_landmarks"), uo(t2, "pose_world_landmarks"), uo(t2, "face_landmarks"), uo(t2, "left_hand_landmarks"), uo(t2, "left_hand_world_landmarks"), uo(t2, "right_hand_landmarks"), uo(t2, "right_hand_world_landmarks");
      var e2 = new Zs(), r2 = new Cs();
      Dr(r2, 1, "type.googleapis.com/mediapipe.tasks.vision.holistic_landmarker.proto.HolisticLandmarkerGraphOptions"), (function(t3, e3) {
        if (null != e3) if (Array.isArray(e3)) er(t3, 2, Oe(e3, 0, $e));
        else {
          if (!("string" == typeof e3 || e3 instanceof F || k(e3))) throw Error("invalid value in Any.value field: " + e3 + " expected a ByteString, a base64 encoded string, a Uint8Array or a jspb array");
          lr(t3, 2, ht(e3, false), I());
        }
      })(r2, this.l.h());
      var n2 = new no();
      Dr(n2, 2, "mediapipe.tasks.vision.holistic_landmarker.HolisticLandmarkerGraph"), Lr(n2, 8, Cs, r2), eo(n2, "IMAGE:input_frames_image"), ro(n2, "POSE_LANDMARKS:pose_landmarks"), ro(n2, "POSE_WORLD_LANDMARKS:pose_world_landmarks"), ro(n2, "FACE_LANDMARKS:face_landmarks"), ro(n2, "LEFT_HAND_LANDMARKS:left_hand_landmarks"), ro(n2, "LEFT_HAND_WORLD_LANDMARKS:left_hand_world_landmarks"), ro(n2, "RIGHT_HAND_LANDMARKS:right_hand_landmarks"), ro(n2, "RIGHT_HAND_WORLD_LANDMARKS:right_hand_world_landmarks"), n2.C(e2), ao(t2, n2), qh(this, t2), this.h.attachProtoListener("pose_landmarks", (t3, e3) => {
        Ac(t3, this.i.poseLandmarks), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("pose_landmarks", (t3) => {
        Yh(this, t3);
      }), this.h.attachProtoListener("pose_world_landmarks", (t3, e3) => {
        var r3 = this.i.poseWorldLandmarks;
        t3 = To(t3), r3.push(Va(t3)), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("pose_world_landmarks", (t3) => {
        Yh(this, t3);
      }), this.outputPoseSegmentationMasks && (ro(n2, "POSE_SEGMENTATION_MASK:pose_segmentation_mask"), Jh(this, "pose_segmentation_mask"), this.h.ka("pose_segmentation_mask", (t3, e3) => {
        this.i.poseSegmentationMasks = [Ju(this, t3, true, !this.G)], Yh(this, e3);
      }), this.h.attachEmptyPacketListener("pose_segmentation_mask", (t3) => {
        this.i.poseSegmentationMasks = [], Yh(this, t3);
      })), this.h.attachProtoListener("face_landmarks", (t3, e3) => {
        Ac(t3, this.i.faceLandmarks), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("face_landmarks", (t3) => {
        Yh(this, t3);
      }), this.outputFaceBlendshapes && (uo(t2, "extra_blendshapes"), ro(n2, "FACE_BLENDSHAPES:extra_blendshapes"), this.h.attachProtoListener("extra_blendshapes", (t3, e3) => {
        var r3 = this.i.faceBlendshapes;
        this.outputFaceBlendshapes && (t3 = vo(t3), r3.push(Ua(t3.h() ?? []))), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("extra_blendshapes", (t3) => {
        Yh(this, t3);
      })), this.h.attachProtoListener("left_hand_landmarks", (t3, e3) => {
        Ac(t3, this.i.leftHandLandmarks), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("left_hand_landmarks", (t3) => {
        Yh(this, t3);
      }), this.h.attachProtoListener("left_hand_world_landmarks", (t3, e3) => {
        var r3 = this.i.leftHandWorldLandmarks;
        t3 = To(t3), r3.push(Va(t3)), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("left_hand_world_landmarks", (t3) => {
        Yh(this, t3);
      }), this.h.attachProtoListener("right_hand_landmarks", (t3, e3) => {
        Ac(t3, this.i.rightHandLandmarks), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("right_hand_landmarks", (t3) => {
        Yh(this, t3);
      }), this.h.attachProtoListener("right_hand_world_landmarks", (t3, e3) => {
        var r3 = this.i.rightHandWorldLandmarks;
        t3 = To(t3), r3.push(Va(t3)), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("right_hand_world_landmarks", (t3) => {
        Yh(this, t3);
      }), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  Tc.prototype.detectForVideo = Tc.prototype.sa, Tc.prototype.detect = Tc.prototype.ra, Tc.prototype.setOptions = Tc.prototype.C, Tc.createFromModelPath = function(t2, e2) {
    return Xu(Tc, t2, { baseOptions: { modelAssetPath: e2 } });
  }, Tc.createFromModelBuffer = function(t2, e2) {
    return Xu(Tc, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, Tc.createFromOptions = function(t2, e2) {
    return Xu(Tc, t2, e2);
  }, Tc.HAND_CONNECTIONS = dc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.HAND_CONNECTIONS", Tc.HAND_CONNECTIONS), Tc.POSE_CONNECTIONS = yc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.POSE_CONNECTIONS", Tc.POSE_CONNECTIONS), Tc.FACE_LANDMARKS_LIPS = tc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LIPS", Tc.FACE_LANDMARKS_LIPS), Tc.FACE_LANDMARKS_LEFT_EYE = ec, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYE", Tc.FACE_LANDMARKS_LEFT_EYE), Tc.FACE_LANDMARKS_LEFT_EYEBROW = rc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYEBROW", Tc.FACE_LANDMARKS_LEFT_EYEBROW), Tc.FACE_LANDMARKS_LEFT_IRIS = nc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_IRIS", Tc.FACE_LANDMARKS_LEFT_IRIS), Tc.FACE_LANDMARKS_RIGHT_EYE = ic, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYE", Tc.FACE_LANDMARKS_RIGHT_EYE), Tc.FACE_LANDMARKS_RIGHT_EYEBROW = sc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW", Tc.FACE_LANDMARKS_RIGHT_EYEBROW), Tc.FACE_LANDMARKS_RIGHT_IRIS = oc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_IRIS", Tc.FACE_LANDMARKS_RIGHT_IRIS), Tc.FACE_LANDMARKS_FACE_OVAL = ac, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_FACE_OVAL", Tc.FACE_LANDMARKS_FACE_OVAL), Tc.FACE_LANDMARKS_CONTOURS = hc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_CONTOURS", Tc.FACE_LANDMARKS_CONTOURS), Tc.FACE_LANDMARKS_TESSELATION = uc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_TESSELATION", Tc.FACE_LANDMARKS_TESSELATION);
  var bc = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "input_image", "norm_rect", true), this.l = { classifications: [] }, Tr(t2 = this.i = new Ea(), 0, 1, e2 = new Ho());
    }
    D() {
      return "ImageClassifier";
    }
    get baseOptions() {
      return yr(this.i, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.i, 0, 1, t2);
    }
    C(t2) {
      return Tr(this.i, 0, 2, Pa(t2, yr(this.i, $o, 2))), this.u(t2);
    }
    o(t2, e2) {
      return this.l = { classifications: [] }, Yu(this, t2, e2), this.l;
    }
    A(t2, e2, r2) {
      return this.l = { classifications: [] }, qu(this, t2, r2, e2), this.l;
    }
    v() {
      var t2 = new co();
      ho(t2, "input_image"), ho(t2, "norm_rect"), uo(t2, "classifications");
      var e2 = new Zs();
      ni(e2, wa, this.i);
      var r2 = new no();
      Dr(r2, 2, "mediapipe.tasks.vision.image_classifier.ImageClassifierGraph"), eo(r2, "IMAGE:input_image"), eo(r2, "NORM_RECT:norm_rect"), ro(r2, "CLASSIFICATIONS:classifications"), r2.C(e2), ao(t2, r2), this.h.attachProtoListener("classifications", (t3, e3) => {
        this.l = ja(Io(t3)), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("classifications", (t3) => {
        Yh(this, t3);
      }), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  bc.prototype.classifyForVideo = bc.prototype.A, bc.prototype.classify = bc.prototype.o, bc.prototype.setOptions = bc.prototype.C, bc.createFromModelPath = function(t2, e2) {
    return Xu(bc, t2, { baseOptions: { modelAssetPath: e2 } });
  }, bc.createFromModelBuffer = function(t2, e2) {
    return Xu(bc, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, bc.createFromOptions = function(t2, e2) {
    return Xu(bc, t2, e2);
  };
  var kc = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "image_in", "norm_rect", true), this.i = new Aa(), this.embeddings = { embeddings: [] }, Tr(t2 = this.i, 0, 1, e2 = new Ho());
    }
    D() {
      return "ImageEmbedder";
    }
    get baseOptions() {
      return yr(this.i, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.i, 0, 1, t2);
    }
    C(t2) {
      var e2 = this.i, r2 = yr(this.i, Po, 2);
      return r2 = r2 ? Ve(r2) : new Po(), void 0 !== t2.l2Normalize ? er(r2, 1, Xt(t2.l2Normalize)) : "l2Normalize" in t2 && er(r2, 1), void 0 !== t2.quantize ? er(r2, 2, Xt(t2.quantize)) : "quantize" in t2 && er(r2, 2), Tr(e2, 0, 2, r2), this.u(t2);
    }
    l(t2, e2) {
      return Yu(this, t2, e2), this.embeddings;
    }
    o(t2, e2, r2) {
      return qu(this, t2, r2, e2), this.embeddings;
    }
    v() {
      var t2 = new co();
      ho(t2, "image_in"), ho(t2, "norm_rect"), uo(t2, "embeddings_out");
      var e2 = new Zs();
      ni(e2, Ta, this.i);
      var r2 = new no();
      Dr(r2, 2, "mediapipe.tasks.vision.image_embedder.ImageEmbedderGraph"), eo(r2, "IMAGE:image_in"), eo(r2, "NORM_RECT:norm_rect"), ro(r2, "EMBEDDINGS:embeddings_out"), r2.C(e2), ao(t2, r2), this.h.attachProtoListener("embeddings_out", (t3, e3) => {
        t3 = Do(t3), this.embeddings = (function(t4) {
          return { embeddings: wr(t4, No, 1).map((t5) => {
            var e4 = { headIndex: xr(t5, 3) ?? 0 ?? -1, headName: de(Qe(t5, 4)) ?? "" ?? "" };
            if (ir(t5, 1, Oo)) t5 = sr(t5 = Ir(t5, Ro, 1, Oo), 1, Kt), e4.floatEmbedding = t5.slice();
            else {
              let r3 = new Uint8Array(0);
              e4.quantizedEmbedding = Ir(t5, Co, 2, Oo)?.h()?.i() ?? r3;
            }
            return e4;
          }), timestampMs: Ba(Qe(t4, 2, void 0, oe) ?? Je) };
        })(t3), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("embeddings_out", (t3) => {
        Yh(this, t3);
      }), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  kc.cosineSimilarity = function(t2, e2) {
    if (t2.floatEmbedding && e2.floatEmbedding) t2 = Ka(t2.floatEmbedding, e2.floatEmbedding);
    else {
      if (!t2.quantizedEmbedding || !e2.quantizedEmbedding) throw Error("Cannot compute cosine similarity between quantized and float embeddings.");
      t2 = Ka(Wa(t2.quantizedEmbedding), Wa(e2.quantizedEmbedding));
    }
    return t2;
  }, kc.prototype.embedForVideo = kc.prototype.o, kc.prototype.embed = kc.prototype.l, kc.prototype.setOptions = kc.prototype.C, kc.createFromModelPath = function(t2, e2) {
    return Xu(kc, t2, { baseOptions: { modelAssetPath: e2 } });
  }, kc.createFromModelBuffer = function(t2, e2) {
    return Xu(kc, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, kc.createFromOptions = function(t2, e2) {
    return Xu(kc, t2, e2);
  };
  var Sc = class {
    constructor(t2, e2, r2) {
      this.confidenceMasks = t2, this.categoryMask = e2, this.qualityScores = r2;
    }
    close() {
      this.confidenceMasks?.forEach((t2) => {
        t2.close();
      }), this.categoryMask?.close();
    }
  };
  function Lc(t2) {
    var e2 = (function(t3) {
      return wr(t3, no, 1);
    })(t2.da()).filter((t3) => (de(Qe(t3, 1)) ?? "").includes("mediapipe.tasks.TensorsToSegmentationCalculator"));
    if (t2.o = [], e2.length > 1) throw Error("The graph has more than one mediapipe.tasks.TensorsToSegmentationCalculator.");
    1 === e2.length && (yr(e2[0], Zs, 7)?.v()?.h() ?? /* @__PURE__ */ new Map()).forEach((e3, r2) => {
      t2.o[Number(r2)] = de(Qe(e3, 1)) ?? "";
    });
  }
  function xc(t2) {
    t2.categoryMask = void 0, t2.confidenceMasks = void 0, t2.qualityScores = void 0;
  }
  function Fc(t2) {
    try {
      let e2 = new Sc(t2.confidenceMasks, t2.categoryMask, t2.qualityScores);
      if (!t2.l) return e2;
      t2.l(e2);
    } finally {
      Zh(t2);
    }
  }
  Sc.prototype.close = Sc.prototype.close;
  var Ic = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "image_in", "norm_rect", false), this.o = [], this.outputCategoryMask = false, this.outputConfidenceMasks = true, this.i = new xa(), this.H = new ba(), Tr(this.i, 0, 3, this.H), Tr(t2 = this.i, 0, 1, e2 = new Ho());
    }
    D() {
      return "ImageSegmenter";
    }
    get baseOptions() {
      return yr(this.i, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.i, 0, 1, t2);
    }
    C(t2) {
      return void 0 !== t2.displayNamesLocale ? er(this.i, 2, le(t2.displayNamesLocale)) : "displayNamesLocale" in t2 && er(this.i, 2), "outputCategoryMask" in t2 && (this.outputCategoryMask = t2.outputCategoryMask ?? false), "outputConfidenceMasks" in t2 && (this.outputConfidenceMasks = t2.outputConfidenceMasks ?? true), super.u(t2);
    }
    L() {
      Lc(this);
    }
    segment(t2, e2, r2) {
      var n2 = "function" != typeof e2 ? e2 : {};
      return this.l = "function" == typeof e2 ? e2 : r2, xc(this), Yu(this, t2, n2), Fc(this);
    }
    G(t2, e2, r2, n2) {
      var i2 = "function" != typeof r2 ? r2 : {};
      return this.l = "function" == typeof r2 ? r2 : n2, xc(this), qu(this, t2, i2, e2), Fc(this);
    }
    A() {
      return this.o;
    }
    v() {
      var t2 = new co();
      ho(t2, "image_in"), ho(t2, "norm_rect");
      var e2 = new Zs();
      ni(e2, Fa, this.i);
      var r2 = new no();
      Dr(r2, 2, "mediapipe.tasks.vision.image_segmenter.ImageSegmenterGraph"), eo(r2, "IMAGE:image_in"), eo(r2, "NORM_RECT:norm_rect"), r2.C(e2), ao(t2, r2), qh(this, t2), this.outputConfidenceMasks && (uo(t2, "confidence_masks"), ro(r2, "CONFIDENCE_MASKS:confidence_masks"), Jh(this, "confidence_masks"), this.h.la("confidence_masks", (t3, e3) => {
        this.confidenceMasks = t3.map((t4) => Ju(this, t4, true, !this.l)), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("confidence_masks", (t3) => {
        this.confidenceMasks = [], Yh(this, t3);
      })), this.outputCategoryMask && (uo(t2, "category_mask"), ro(r2, "CATEGORY_MASK:category_mask"), Jh(this, "category_mask"), this.h.ka("category_mask", (t3, e3) => {
        this.categoryMask = Ju(this, t3, false, !this.l), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("category_mask", (t3) => {
        this.categoryMask = void 0, Yh(this, t3);
      })), uo(t2, "quality_scores"), ro(r2, "QUALITY_SCORES:quality_scores"), this.h.attachFloatVectorListener("quality_scores", (t3, e3) => {
        this.qualityScores = t3, Yh(this, e3);
      }), this.h.attachEmptyPacketListener("quality_scores", (t3) => {
        this.categoryMask = void 0, Yh(this, t3);
      }), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  Ic.prototype.getLabels = Ic.prototype.A, Ic.prototype.segmentForVideo = Ic.prototype.G, Ic.prototype.segment = Ic.prototype.segment, Ic.prototype.setOptions = Ic.prototype.C, Ic.createFromModelPath = function(t2, e2) {
    return Xu(Ic, t2, { baseOptions: { modelAssetPath: e2 } });
  }, Ic.createFromModelBuffer = function(t2, e2) {
    return Xu(Ic, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, Ic.createFromOptions = function(t2, e2) {
    return Xu(Ic, t2, e2);
  };
  var Rc = { 0: 0, 1: 1, 2: 2, 3: 3 };
  function Cc() {
    return Ih() ? void 0 : document.createElement("canvas");
  }
  var Nc = class extends Qh {
    constructor(t2, e2) {
      super(new Hh(t2, e2)), this.o = new uu(), this.delegate = "CPU", this.i = 0, this.baseOptions = new Ho(), this.A = this.l = 0;
    }
    D() {
      return "InteractiveSegmenter";
    }
    get j() {
      return this.h.j;
    }
    C(t2) {
      return this.delegate = t2.baseOptions?.delegate ?? "CPU", super.u(t2);
    }
    G(t2) {
      if (0 === this.i) throw Error("Segmenter is not initialized.");
      var e2;
      if (0 !== this.l && (this.j._free(this.l), this.l = 0), !(e2 = "undefined" != typeof ImageData && t2 instanceof ImageData)) if ("object" != typeof t2 || null === t2) e2 = false;
      else {
        e2 = t2.data;
        var r2 = t2.width, n2 = t2.height;
        e2 = Number.isInteger(r2) && r2 > 0 && Number.isInteger(n2) && n2 > 0 && (e2 instanceof Uint8ClampedArray || e2 instanceof Uint8Array);
      }
      if (e2) e2 = t2.width, r2 = t2.height, t2 = t2.data;
      else {
        if ([e2, r2] = Ch(t2), "undefined" != typeof OffscreenCanvas) n2 = new OffscreenCanvas(e2, r2);
        else {
          if ("undefined" == typeof document) throw Error("Canvas is not supported in this environment.");
          n2 = document.createElement("canvas");
        }
        if (n2.width = e2, n2.height = r2, !(n2 = n2.getContext("2d"))) throw Error("Canvas 2D context is not supported in this environment.");
        n2.drawImage(t2, 0, 0), t2 = n2.getImageData(0, 0, e2, r2).data;
      }
      if (!t2) throw Error("Unsupported image source or failed to extract image pixels.");
      n2 = (function({ Ca: t3, width: e3, height: r3 }) {
        if (e3 <= 0 || r3 <= 0) throw Error(`Invalid image dimensions: ${e3}x${r3}. Dimensions must be positive.`);
        if (t3 % (e3 * r3) !== 0) throw Error(`Invalid image dimensions or pixel data length. Pixel data length ${t3} is not a multiple of the number of pixels (${e3 * r3}).`);
        if (4 !== (t3 /= e3 * r3) && 3 !== t3 && 1 !== t3) throw Error(`Invalid image dimensions or pixel data length. Calculated channels: ${t3}. Expected 1, 3, or 4.`);
        return t3;
      })({ Ca: t2.length, width: e2, height: r2 });
      var i2 = this.j._malloc(t2.length);
      if (this.j.HEAPU8.set(t2, i2), this.l = i2, !this.j._interactive_segmenter_set_image(this.i, i2, e2, r2, n2)) throw Error("Failed to set image on native engine.");
    }
    segment(t2) {
      if (0 === this.i) throw Error("Segmenter is not initialized.");
      var e2 = (function(t3) {
        t3 = t3.map(({ isCompleted: t4, brushMode: e4, point: r3 }) => {
          e4 = Rc[e4] ?? 0, r3 = r3.map(({ x: t5, y: e5 }) => {
            var r4 = new Ia();
            return lr(r4, 1, null == t5 ? t5 : Wt(t5), 0), lr(r4, 2, null == e5 ? e5 : Wt(e5), 0), r4;
          });
          var n3 = new Ra();
          return lr(n3, 3, Xt(t4), false), lr(n3, 1, qt(e4), 0), kr(n3, 2, r3), n3;
        });
        var e3 = new Ca();
        return kr(e3, 1, t3), Na(e3);
      })(t2);
      t2 = this.j._malloc(e2.length), this.j.HEAPU8.set(e2, t2);
      var r2 = this.j._malloc(12), n2 = r2 + 4, i2 = r2 + 8, s2 = 0, o2 = this.A++;
      try {
        if (this.m) if ("GPU" === this.delegate) {
          var a2 = this.m;
          ++a2.h.S, a2.i.set(o2, performance.now());
        } else {
          var h2 = this.m;
          ++h2.h.P, h2.i.set(o2, performance.now());
        }
        if (0 === (s2 = this.j._interactive_segmenter_segment(this.i, t2, e2.length, r2, n2, i2))) throw Error("Segmentation failed.");
        this.m?.qa(o2);
        let u2 = this.j.HEAPU32[r2 / 4], c2 = this.j.HEAPU32[n2 / 4], l2 = new Float32Array(this.j.HEAPU8.buffer, s2, this.j.HEAPU32[i2 / 4] / 4), d2 = new Float32Array(l2);
        if (a2 = u2 * c2, (d2 instanceof Uint8Array || d2 instanceof Float32Array) && d2.length !== a2) throw Error("Unsupported channel count: " + d2.length / a2);
        return new wu([d2], true, false, this.h.j.canvas ?? void 0, this.o, u2, c2);
      } finally {
        0 !== t2 && this.j._free(t2), 0 !== r2 && this.j._free(r2), 0 !== s2 && this.j._free(s2);
      }
    }
    v() {
      0 !== this.i && (this.m?.oa(), this.j._interactive_segmenter_close(this.i), this.i = 0), 0 !== this.l && (this.j._free(this.l), this.l = 0);
      var t2 = new Uo();
      if ("GPU" === this.delegate) {
        var e2 = new js();
        br(t2, 2, jo, e2);
      } else Rr(e2 = new qs(), 1, 4), br(t2, 1, jo, e2);
      if (Tr(this.baseOptions, 0, 3, t2), t2 = Ko(this.baseOptions), e2 = this.j._malloc(t2.length), this.j.HEAPU8.set(t2, e2), this.i = this.j._interactive_segmenter_create(e2, t2.length), this.j._free(e2), 0 === this.i) throw Error("Failed to create native InteractiveSegmenter engine.");
      this.m?.pa();
    }
    close() {
      0 !== this.i && (this.j._interactive_segmenter_close(this.i), this.i = 0), 0 !== this.l && (this.j._free(this.l), this.l = 0), this.o.close(), super.close();
    }
  };
  Nc.prototype.close = Nc.prototype.close, Nc.prototype.segment = Nc.prototype.segment, Nc.prototype.setImage = Nc.prototype.G, Nc.prototype.setOptions = Nc.prototype.C, Nc.createFromModelPath = function(t2, e2) {
    return Wh(Nc, Cc(), t2, { baseOptions: { modelAssetPath: e2 } });
  }, Nc.createFromModelBuffer = function(t2, e2) {
    return Wh(Nc, Cc(), t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, Nc.createFromOptions = function(t2, e2) {
    var r2 = e2.canvas ?? Cc();
    return Wh(Nc, r2, t2, e2);
  };
  var Oc = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "input_frame_gpu", "norm_rect", false), this.l = { detections: [] }, Tr(t2 = this.i = new Oa(), 0, 1, e2 = new Ho());
    }
    D() {
      return "ObjectDetector";
    }
    get baseOptions() {
      return yr(this.i, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.i, 0, 1, t2);
    }
    C(t2) {
      return void 0 !== t2.displayNamesLocale ? er(this.i, 2, le(t2.displayNamesLocale)) : "displayNamesLocale" in t2 && er(this.i, 2), void 0 !== t2.maxResults ? Rr(this.i, 3, t2.maxResults) : "maxResults" in t2 && er(this.i, 3), void 0 !== t2.scoreThreshold ? Or(this.i, 4, t2.scoreThreshold) : "scoreThreshold" in t2 && er(this.i, 4), void 0 !== t2.categoryAllowlist ? $r(this.i, 5, t2.categoryAllowlist) : "categoryAllowlist" in t2 && er(this.i, 5), void 0 !== t2.categoryDenylist ? $r(this.i, 6, t2.categoryDenylist) : "categoryDenylist" in t2 && er(this.i, 6), this.u(t2);
    }
    o(t2, e2) {
      return this.l = { detections: [] }, Yu(this, t2, e2), this.l;
    }
    A(t2, e2, r2) {
      return this.l = { detections: [] }, qu(this, t2, r2, e2), this.l;
    }
    v() {
      var t2 = new co();
      ho(t2, "input_frame_gpu"), ho(t2, "norm_rect"), uo(t2, "detections");
      var e2 = new Zs();
      ni(e2, Da, this.i);
      var r2 = new no();
      Dr(r2, 2, "mediapipe.tasks.vision.ObjectDetectorGraph"), eo(r2, "IMAGE:input_frame_gpu"), eo(r2, "NORM_RECT:norm_rect"), ro(r2, "DETECTIONS:detections"), r2.C(e2), ao(t2, r2), this.h.attachProtoVectorListener("detections", (t3, e3) => {
        for (let e4 of t3) t3 = wo(e4), this.l.detections.push(Ga(t3));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("detections", (t3) => {
        Yh(this, t3);
      }), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  Oc.prototype.detectForVideo = Oc.prototype.A, Oc.prototype.detect = Oc.prototype.o, Oc.prototype.setOptions = Oc.prototype.C, Oc.createFromModelPath = async function(t2, e2) {
    return Xu(Oc, t2, { baseOptions: { modelAssetPath: e2 } });
  }, Oc.createFromModelBuffer = function(t2, e2) {
    return Xu(Oc, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, Oc.createFromOptions = function(t2, e2) {
    return Xu(Oc, t2, e2);
  };
  var Dc = class {
    constructor(t2, e2, r2) {
      this.landmarks = t2, this.worldLandmarks = e2, this.segmentationMasks = r2;
    }
    close() {
      this.segmentationMasks?.forEach((t2) => {
        t2.close();
      });
    }
  };
  function $c(t2) {
    t2.landmarks = [], t2.worldLandmarks = [], t2.segmentationMasks = void 0;
  }
  function Mc(t2) {
    try {
      let e2 = new Dc(t2.landmarks, t2.worldLandmarks, t2.segmentationMasks);
      if (!t2.o) return e2;
      t2.o(e2);
    } finally {
      Zh(t2);
    }
  }
  Dc.prototype.close = Dc.prototype.close;
  var Pc = class extends Zu {
    constructor(t2, e2) {
      super(new Ku(t2, e2), "image_in", "norm_rect", false), this.landmarks = [], this.worldLandmarks = [], this.outputSegmentationMasks = false, Tr(t2 = this.i = new $a(), 0, 1, e2 = new Ho()), this.A = new ga(), Tr(this.i, 0, 3, this.A), this.l = new ma(), Tr(this.i, 0, 2, this.l), Rr(this.l, 4, 1), Or(this.l, 2, 0.5), Or(this.A, 2, 0.5), Or(this.i, 4, 0.5);
    }
    D() {
      return "PoseLandmarker";
    }
    get baseOptions() {
      return yr(this.i, Ho, 1);
    }
    set baseOptions(t2) {
      Tr(this.i, 0, 1, t2);
    }
    C(t2) {
      return "numPoses" in t2 && Rr(this.l, 4, t2.numPoses ?? 1), "minPoseDetectionConfidence" in t2 && Or(this.l, 2, t2.minPoseDetectionConfidence ?? 0.5), "minTrackingConfidence" in t2 && Or(this.i, 4, t2.minTrackingConfidence ?? 0.5), "minPosePresenceConfidence" in t2 && Or(this.A, 2, t2.minPosePresenceConfidence ?? 0.5), "outputSegmentationMasks" in t2 && (this.outputSegmentationMasks = t2.outputSegmentationMasks ?? false), this.u(t2);
    }
    G(t2, e2, r2) {
      var n2 = "function" != typeof e2 ? e2 : {};
      return this.o = "function" == typeof e2 ? e2 : r2, $c(this), Yu(this, t2, n2), Mc(this);
    }
    H(t2, e2, r2, n2) {
      var i2 = "function" != typeof r2 ? r2 : {};
      return this.o = "function" == typeof r2 ? r2 : n2, $c(this), qu(this, t2, i2, e2), Mc(this);
    }
    v() {
      var t2 = new co();
      ho(t2, "image_in"), ho(t2, "norm_rect"), uo(t2, "normalized_landmarks"), uo(t2, "world_landmarks"), uo(t2, "segmentation_masks");
      var e2 = new Zs();
      ni(e2, Ma, this.i);
      var r2 = new no();
      Dr(r2, 2, "mediapipe.tasks.vision.pose_landmarker.PoseLandmarkerGraph"), eo(r2, "IMAGE:image_in"), eo(r2, "NORM_RECT:norm_rect"), ro(r2, "NORM_LANDMARKS:normalized_landmarks"), ro(r2, "WORLD_LANDMARKS:world_landmarks"), r2.C(e2), ao(t2, r2), qh(this, t2), this.h.attachProtoVectorListener("normalized_landmarks", (t3, e3) => {
        this.landmarks = [];
        for (let e4 of t3) t3 = ko(e4), this.landmarks.push(Ha(t3));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("normalized_landmarks", (t3) => {
        this.landmarks = [], Yh(this, t3);
      }), this.h.attachProtoVectorListener("world_landmarks", (t3, e3) => {
        this.worldLandmarks = [];
        for (let e4 of t3) t3 = To(e4), this.worldLandmarks.push(Va(t3));
        Yh(this, e3);
      }), this.h.attachEmptyPacketListener("world_landmarks", (t3) => {
        this.worldLandmarks = [], Yh(this, t3);
      }), this.outputSegmentationMasks && (ro(r2, "SEGMENTATION_MASK:segmentation_masks"), Jh(this, "segmentation_masks"), this.h.la("segmentation_masks", (t3, e3) => {
        this.segmentationMasks = t3.map((t4) => Ju(this, t4, true, !this.o)), Yh(this, e3);
      }), this.h.attachEmptyPacketListener("segmentation_masks", (t3) => {
        this.segmentationMasks = [], Yh(this, t3);
      })), t2 = t2.h(), this.setGraph(new Uint8Array(t2), true);
    }
  };
  Pc.prototype.detectForVideo = Pc.prototype.H, Pc.prototype.detect = Pc.prototype.G, Pc.prototype.setOptions = Pc.prototype.C, Pc.createFromModelPath = function(t2, e2) {
    return Xu(Pc, t2, { baseOptions: { modelAssetPath: e2 } });
  }, Pc.createFromModelBuffer = function(t2, e2) {
    return Xu(Pc, t2, { baseOptions: { modelAssetBuffer: e2 } });
  }, Pc.createFromOptions = function(t2, e2) {
    return Xu(Pc, t2, e2);
  }, Pc.POSE_CONNECTIONS = yc, r("module$exports$google3$third_party$mediapipe$tasks$web$vision$pose_landmarker$pose_landmarker.PoseLandmarker.POSE_CONNECTIONS", Pc.POSE_CONNECTIONS);
  return __toCommonJS(vision_bundle_exports);
})();
