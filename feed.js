// Adapted from troubleFixer/bilibili-douyin-feed 2.3.0 (MIT, see LICENSE)
const BiliFeed=(()=>{
    // ========== MD5 (WBI签名用) ==========
    // WBI uses MD5 over the ASCII URL-encoded query.
    function md5(str){
        const data=new Uint8Array(64*Math.ceil((str.length+9)/64));
        data.set(new TextEncoder().encode(str));
        data[str.length]=128;
        const view=new DataView(data.buffer);
        view.setUint32(data.length-8,str.length*8,true);
        const state=new Uint32Array([0x67452301,0xefcdab89,0x98badcfe,0x10325476]);
        const shifts=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
        for(let off=0;off<data.length;off+=64){
            let [a,b,c,d]=state;
            for(let i=0;i<64;i++){
                const r=i>>4, s=shifts[r*4+i%4];
                const f=[(b&c)|(~b&d),(d&b)|(~d&c),b^c^d,c^(b|~d)][r];
                const j=[i,5*i+1,3*i+5,7*i][r]%16;
                const n=a+f+view.getUint32(off+4*j,true)+Math.floor(Math.abs(Math.sin(i+1))*4294967296);
                [a,b,c,d]=[d,(b+((n<<s)|(n>>>(32-s))))|0,b,c];
            }
            [a,b,c,d].forEach((v,i)=>state[i]+=v);
        }
        return Array.from(new Uint8Array(state.buffer),x=>x.toString(16).padStart(2,'0')).join('');
    }
    const mixinTab = [
        46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35,
        27, 43, 5, 49, 33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13,
        37, 48, 7, 16, 24, 55, 40, 61, 26, 17, 0, 1, 60, 51, 30, 4,
        22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11, 36, 20, 34, 44, 52
    ];
    const wbi = {
        imgKey: '', subKey: '', ready: false,
        async init() {
            if (this.ready) return;
            try {
                var r = await fetch('https://api.bilibili.com/x/web-interface/nav', { credentials: 'include', signal:AbortSignal.timeout(5000) });
                var d = await r.json();
                if (d.data && d.data.wbi_img) {
                    this.imgKey = d.data.wbi_img.img_url.split('/').pop().split('.')[0];
                    this.subKey = d.data.wbi_img.sub_url.split('/').pop().split('.')[0];
                    this.ready = true;
                    console.log('[B站刷视频] WBI签名就绪');
                }
            } catch (e) {
                console.error('[B站刷视频] WBI初始化失败', e);
            }
        },
        getMixin(o) {
            return mixinTab.reduce(function (a, t) { return a + o.charAt(t); }, '').slice(0, 32);
        },
        sign(p) {
            if (!this.ready) return p;
            var mk = this.getMixin(this.imgKey + this.subKey);
            var t = Math.round(Date.now() / 1000);
            var f = {};
            p = {...p, wts:t}; Object.keys(p).sort().forEach(function (k) {
                var v = p[k];
                if (v == null) return;
                if (typeof v === 'string') v = v.replace(/[!'()*]/g, '');
                f[k] = v;
            });
            f.wts = t;
            var q = new URLSearchParams(f).toString();
            var wr = md5(q + mk);
            return Object.assign({}, f, { w_rid: wr });
        }
    };

    // ========== B站API ==========
    const API = {
        freshIdx: 1, freshIdx1h: 1,
        async getRecommend(ps) {
            if (!ps) ps = 10;
            await wbi.init();
            var p = {
                y_num: 0, fresh_type: 3, fetch_row: 1, version: 1, ps: ps,
                fresh_idx: this.freshIdx, fresh_idx_1h: this.freshIdx1h,
                homepage_ver: 1, platform: 'pc',
                screen: screen.width + '-' + screen.height,
                web_location: 1401.01
            };
            try {
                var sp = wbi.sign(p);
                var q = new URLSearchParams(sp).toString();
                var r = await fetch('https://api.bilibili.com/x/web-interface/wbi/index/top/feed/rcmd?' + q, {
                    credentials: 'include',
                    signal:AbortSignal.timeout(6000)
                });
                var d = await r.json();
                if (d.code === 0 && d.data && d.data.item) {
                    if (d.data.fresh_idx) this.freshIdx = d.data.fresh_idx;
                    if (d.data.fresh_idx_1h) this.freshIdx1h = d.data.fresh_idx_1h;
                    return d.data.item.filter(function (i) {
                        return i.bvid && i.goto === 'av' && !i.is_ad;
                    });
                }
                return [];
            } catch (e) {
                console.warn('[B站刷视频] 推荐API失败，降级到热门API', e);
                return [];
            }
        },
        async getPopular(pn, ps) {
            if (!pn) pn = 1;
            if (!ps) ps = 20;
            try {
                var r = await fetch('https://api.bilibili.com/x/web-interface/popular?pn=' + pn + '&ps=' + ps, {
                    signal:AbortSignal.timeout(6000), credentials: 'include'
                });
                var d = await r.json();
                if (d.code === 0 && d.data && d.data.list) {
                    return d.data.list.map(function (i) {
                        return Object.assign({}, i, { goto: 'av', rcmd_reason: { content: '热门推荐' } });
                    });
                }
                return [];
            } catch (e) { return []; }
        }
    };
    let page=1, pending;
    const seen=new Set();
    function fresh(rows,source){
        return rows.filter(v=>{
            if(!/^BV[0-9a-z]{10}$/i.test(v.bvid)||seen.has(v.bvid))return false;
            seen.add(v.bvid);v.source=source;return true;
        });
    }
    async function batch(){
        const last=API.freshIdx, hour=API.freshIdx1h;
        const items=fresh(await API.getRecommend(16),'推荐');
        API.freshIdx=Math.max(last+1,Number(API.freshIdx)||1);
        API.freshIdx1h=Math.max(hour+1,Number(API.freshIdx1h)||1);
        if(items.length)return items;
        const hot=fresh(await API.getPopular(page,20),'热门');
        if(hot.length)page++;
        return hot;
    }
    return Object.assign(()=> pending ||= batch().finally(()=>pending=null),{sign:async p=>{await wbi.init();return wbi.sign(p)}});
})();


