import {LB,IH,K,Wl,Wv,iA,ZE,v0,NE,PE,KE,bE,DE,jE,WE,JE,ex,FH,xH,Ia,C0,qf,OE,zE,$E} from './assets/runtime.js'
import {readImage, exportBook} from './media.js'
const   XE = ({
    data: A,
    onUpdatePage: e,
    onUpdateItem: t,
    onDeleteItem: r,
    selectedItemId: n,
    onSelectItem: i,
    pageRef: s,
    onAddPhoto: o,
  }) => {
    const a = A.backgroundPattern
        ? `pattern-${A.backgroundPattern}`
        : "pattern-plain",
      l = (u) => o(u.target);
    return K.jsxs("div", {
      ref: s,
      className: `bg-paper-base ${a} w-full h-full relative overflow-hidden shadow-2xl p-6 box-border rounded-3xl`,
      onClick: () => i(null),
      children: [
        K.jsx("h2", {
          className:
            "font-hand text-terracotta font-bold tracking-widest text-xl text-center mb-6 relative z-10",
          children: "精彩瞬間",
        }),
        K.jsxs("div", {
          className: "album relative w-full h-[calc(100%-4rem)]",
          "data-count": A.items.filter(item => item.type==="photo").length,
          children: [
            !A.items.some(item=>item.type==="photo") &&
              K.jsxs("label", {
                "data-html2canvas-ignore":"true",
                className:
                  "absolute inset-0 flex flex-col items-center justify-center text-ink/30 font-sans cursor-pointer hover:bg-black/5 rounded-xl transition-colors border-2 border-dashed border-ink/10",
                children: [
                  K.jsx(C0, { className: "mb-2 opacity-50", size: 32 }),
                  K.jsx("span", {
                    className: "tracking-widest",
                    children: "點選照片，自動排版",
                  }),
                  K.jsx("span", {
                    className: "text-xs opacity-60 mt-1",
                    children: "(支援批次選取)",
                  }),
                  K.jsx("input", {
                    type: "file",
                    className: "sr-only",
                    accept: "image/*",
                    multiple: !0,
                    onChange: l,
                    disabled: !o,
                  }),
                ],
              }),
            A.items.map((u) =>
              K.jsxs(
                Ia,
                {
                  item: u,
                  onUpdate: t,
                  onDelete: r,
                  isSelected: n === u.id,
                  onSelect: i,
                  className: u.type === "photo" ? "album-shot" : "",
                  children: [
                    u.type === "photo"
                      ? K.jsxs("div", {
                          className:
                            "bg-white p-3 pb-8 shadow-polaroid transform transition-transform relative",
                          style: { width: "100%" },
                          children: [
                            K.jsx("div", {
                              className:
                                "absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 tape opacity-90",
                            }),
                            K.jsx("div", {
                              className:
                                "w-full aspect-square overflow-hidden bg-gray-100 mb-2",
                              children: K.jsx("img", {
                                src: u.src,
                                alt: "Memory",
                                className:
                                  "w-full h-full object-cover pointer-events-none",
                              }),
                            }),
                            K.jsx("input", {
                              type: "text",
                              value: u.caption || "",
                              onChange: (c) =>
                                t(u.id, { caption: c.target.value }),
                              placeholder: "輸入說明...",
                              className:
                                "w-full text-center font-hand text-xl text-ink/80 bg-transparent outline-none placeholder:text-gray-300",
                              onClick: (c) => c.stopPropagation(),
                              onPointerDown: (c) => c.stopPropagation(),
                            }),
                          ],
                        })
                      : null,
                    u.type !== "photo" &&
                      K.jsx("img", {
                        src: u.src,
                        className:
                          "w-32 h-auto drop-shadow-lg mix-blend-multiply pointer-events-none",
                        alt: "Sticker",
                      }),
                  ],
                },
                u.id,
              ),
            ),
          ],
        }),
      ],
    });
  },
  qE = ({ isOpen: A, onClose: e, onAddSticker: t, onAddPhoto: r }) => {
    const n = (s) => r(s.target), i = (s) => t(s.target);
    return A
      ? K.jsxs("div", {
          className:
            "fixed inset-y-0 right-0 w-80 max-w-[88vw] bg-paper shadow-2xl z-50 transform transition-transform flex flex-col border-l border-stone-200",
          children: [
            K.jsxs("div", {
              className:
                "p-4 border-b border-stone-200 flex justify-between items-center bg-stone-50",
              children: [
                K.jsx("h3", {
                  className: "font-serif font-bold text-ink text-lg",
                  children: "照片與貼紙素材",
                }),
                K.jsx("button", {
                  onClick: e, "aria-label":"關閉素材",
                  className: "p-1 hover:bg-stone-200 rounded-full",
                  children: K.jsx(qf, { size: 20 }),
                }),
              ],
            }),
            K.jsxs("div", {
              className: "flex-1 overflow-y-auto p-4 space-y-6",
              children: [
                K.jsxs("div", {
                  children: [
                    K.jsxs("h4", {
                      className:
                        "text-sm font-bold text-stone-600 uppercase tracking-wider mb-3 flex items-center gap-2",
                      children: [K.jsx(OE, { size: 14 }), " 加照片"],
                    }),
                    K.jsxs("label", {
                "data-html2canvas-ignore":"true",
                      className:
                        "flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-stone-300 rounded-lg cursor-pointer hover:bg-stone-50 transition-colors",
                      children: [
                        K.jsx(C0, {
                          size: 24,
                          className: "text-stone-600 mb-1",
                        }),
                        K.jsx("span", {
                          className: "text-sm text-stone-500 font-sans",
                          children: "選擇照片",
                        }),
                        K.jsx("span", {
                          className: "text-sm text-terracotta mt-1",
                          children: "放到「精彩瞬間」，每頁四張",
                        }),
                        K.jsx("input", {
                          type: "file",
                          className: "sr-only",
                          accept: "image/*",
                          multiple: !0,
                          onChange: n,
                        }),
                      ],
                    }),
                  ],
                }),
                K.jsxs("div", {
                  children: [
                    K.jsxs("h4", {
                      className:
                        "text-sm font-bold text-stone-600 uppercase tracking-wider mb-3 flex items-center gap-2",
                      children: [K.jsx(zE, { size: 14 }), " 自己的貼紙"],
                    }),
                    K.jsxs("label", {
                "data-html2canvas-ignore":"true",
                      className:
                        "flex items-center justify-center w-full p-2 border border-stone-300 rounded-lg cursor-pointer hover:bg-stone-50 transition-colors bg-white",
                      children: [
                        K.jsx("span", {
                          className: "text-sm text-stone-600 font-sans",
                          children: "選擇貼紙圖片",
                        }),
                        K.jsx("input", {
                          type: "file",
                          className: "sr-only",
                          accept: "image/*",
                          onChange: i,
                        }),
                      ],
                    }),
                  ],
                }),
                K.jsxs("div", {
                  children: [
                    K.jsx("h4", {
                      className:
                        "text-sm font-bold text-stone-600 uppercase tracking-wider mb-3",
                      children: "旅行與自然",
                    }),
                    K.jsx("div", {
                      className: "grid grid-cols-3 gap-3",
                      children: $E.map((s, o) =>
                        K.jsx(
                          "button",
                          {
                            onClick: () => t(s),
                            className:
                              "aspect-square p-2 bg-white rounded border border-stone-100 shadow-sm hover:shadow-md hover:scale-105 transition-all",
                            children: K.jsx("img", {
                              src: s,
                              alt: "插入貼紙 " + (o+1),
                              className:
                                "w-full h-full object-contain mix-blend-multiply opacity-90",
                            }),
                          },
                          o,
                        ),
                      ),
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
      : null;
  };
const SH = LB(IH),
  HH = () => Math.random().toString(36).substr(2, 9),
  Uc = Math.min(500, window.innerWidth - 32) - 64,
  jl = (A, e, t, r, n, i) => ({
    id: A,
    type: "sticker",
    src: ZE(e),
    x: Uc * t,
    y: r,
    rotation: n,
    scale: i,
  }),
  TH = [
    {
      id: "p1",
      type: "cover",
      items: [
        jl("s1", "hill", 0.04, Uc < 380 ? 40 : 70, -5, 1.15),
        jl("s2", "camera", 0.56, Uc < 380 ? 60 : 120, 12, 0.95),
        jl("s3", "maple", 0.66, 20, 24, 0.7),
      ],
      title: "一日遊手札",
      date: new Date().toLocaleDateString("zh-TW"),
    },
    {
      id: "p2",
      type: "journal",
      items: [],
      title: "今天的精彩旅程",
      content: `在這裡寫下你的心得...

今天天氣很好，我們去了...`,
      backgroundPattern: "dot",
    },
    { id: "p3", type: "grid", items: [], backgroundPattern: "plain" },
    {
      id: "p4",
      type: "back",
      items: [],
      content: "美好回憶",
      backgroundPattern: "kraft",
    },
  ],
  LH = () => {
    const [A, e] = iA.useState(TH),
      [t, r] = iA.useState(0),
      [n, i] = iA.useState(!1),
      [s, o] = iA.useState(!1),
      [a, l] = iA.useState(null),
      [u, c] = iA.useState(!1),
      f = iA.useRef([]),
      h = A[t],
      g = (y) => {
        e((F) => F.map((E, I) => (I === t ? { ...E, ...y } : E)));
      },
      B = (y, F) => {
        const E = {
          id: HH(),
          type: F,
          src: y,
          x: (h.items.length % 3) * Uc * .28,
          y: 12,
          rotation: (Math.random() - 0.5) * 20,
          scale: .76,
          caption: "",
        };
        (e((I) =>
          I.map((S, k) => (k === t ? { ...S, items: [...S.items, E] } : S)),
        ),
          i(!1));
      },
      C = (y, F) => {
        e((E) =>
          E.map((I, S) =>
            S === t
              ? {
                  ...I,
                  items: I.items.map((k) => (k.id === y ? { ...k, ...F } : k)),
                }
              : I,
          ),
        );
      },
      d = (y) => {
        (e((F) =>
          F.map((E, I) =>
            I === t ? { ...E, items: E.items.filter((S) => S.id !== y) } : E,
          ),
        ),
          l(null));
      },
      p = (y) => {
        g({ backgroundPattern: y });
      },
      addMedia = async (input, type) => {
        if(typeof input === "string") { B(input, type); return }
        const files = Array.from(input.files);
        input.value = "";
        if(!files.length)return;
        i(false);
        c(true);
        try {
          const sources = [];
          for (const file of files) sources.push(await readImage(file));
          if(type==="sticker"){ B(sources[0],type);return }
          const pages = A.slice();
          let index = h.type==="grid" ? t : pages.findIndex(page=>page.type==="grid");
          let first;
          for(const src of sources){
            const photoCount = page => page.items.filter(item=>item.type==="photo").length;
            while(photoCount(pages[index])>=4){
              index++;
              if(pages[index]?.type!=="grid")pages.splice(index,0,{...TH[2],id:HH(),items:[]});
            }
            first ??= index;
            const page = pages[index];
            pages[index] = {...page,items:[...page.items,{id:HH(),type,src,x:0,y:0,rotation:0,scale:1,caption:""}]};
          }
          e(pages);r(first);l(null);
        }catch(err){alert("照片無法讀取，請改用 JPG、PNG 或 WebP 圖片。")}
        finally{c(false)}
      },
      w = async () => {
        c(true); l(null);
        try{await exportBook(f.current, FH, xH, SH)}
        catch(error){console.error(error);alert("匯出未完成，請檢查圖片後再試一次。")}
        finally{c(false)}
      },
      Q = h.backgroundPattern || (h.type === "journal" ? "dot" : "plain");
    return K.jsxs("div", {
      className:
        "w-full h-[100dvh] bg-stone-200 flex flex-col items-center justify-center font-sans overflow-hidden",
      children: [
        K.jsxs("div", {
          className:
            "fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md shadow-sm z-40 flex items-center justify-between px-4 sm:px-6",
          children: [
            K.jsx("div", {
              className:
                "font-serif font-bold text-ink text-base sm:text-xl whitespace-nowrap flex items-center gap-2",
              children: K.jsx("span", { children: "一日遊手札" }),
            }),
            K.jsxs("div", {
              className: "flex items-center gap-2 sm:gap-3",
              children: [
                K.jsxs("button", {
                  onClick: () => o(!s),
                  className: `flex items-center gap-2 px-3 py-2 rounded-full transition shadow-sm text-sm font-medium ${s ? "bg-stone-200" : "bg-white border hover:bg-stone-50"}`,
                  children: [
                    K.jsx(v0, { size: 18 }),
                    " ",
                    K.jsx("span", {
                      className: "whitespace-nowrap",
                      children: "設定",
                    }),
                  ],
                }),
                K.jsxs("button", {
                  disabled: u, onClick: () => i(!0),
                  className:
                    "flex items-center gap-2 px-3 sm:px-4 py-2 bg-forest text-white rounded-full shadow-md text-sm font-medium hover:bg-forest/90",
                  children: [
                    K.jsx(NE, { size: 16 }),
                    " ",
                    K.jsx("span", {
                      className: "whitespace-nowrap",
                      children: "照片與貼紙",
                    }),
                  ],
                }),
                K.jsxs("button", {
                  onClick: w,
                  disabled: u,
                  className:
                    "flex items-center gap-2 px-3 sm:px-4 py-2 bg-ink text-white rounded-full shadow-md text-sm font-medium disabled:opacity-50 hover:bg-ink/90",
                  children: [
                    u
                      ? K.jsx(PE, { className: "animate-spin", size: 16 })
                      : K.jsx(KE, { size: 16 }),
                    K.jsx("span", {
                      className: "whitespace-nowrap",
                      children: u?"處理中":"匯出",
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        K.jsxs("div", {
          className:
            "flex-1 w-full max-w-6xl flex items-center justify-center relative p-4 sm:p-8 mt-16 mb-14",
          children: [
            K.jsx("button", {
              onClick: () => r((y) => Math.max(0, y - 1)),
              "aria-label": "上一頁",
              disabled: u || t === 0,
              className:
                "absolute left-1 md:left-10 p-3 rounded-full bg-white shadow-lg disabled:opacity-30 z-30 hover:scale-110 transition",
              children: K.jsx(bE, {}),
            }),
            K.jsx("div", {
              className:
                "relative w-full max-w-[min(500px,calc((100dvh-170px)/1.414))] aspect-[1/1.414] shadow-2xl transition-all",
              children: A.map((y, F) => {
                var I;
                const E = F === t;
                return K.jsxs(
                  "div",
                  {
                    inert: E ? undefined : "",
                    "aria-hidden": !E,
                    className: `absolute inset-0 transition-opacity duration-300 ${E ? "opacity-100 z-20 pointer-events-auto" : "opacity-0 z-0 pointer-events-none"}`,
                    children: [
                      y.type === "cover" &&
                        K.jsx(jE, {
                          data: y,
                          pageRef: (S) => {
                            f.current[F] = S;
                          },
                          onUpdatePage: g,
                          onUpdateItem: C,
                          onDeleteItem: d,
                          selectedItemId: a,
                          onSelectItem: l,
                        }),
                      y.type === "journal" &&
                        K.jsx(WE, {
                          data: y,
                          pageRef: (S) => {
                            f.current[F] = S;
                          },
                          onUpdatePage: g,
                          onUpdateItem: C,
                          onDeleteItem: d,
                          selectedItemId: a,
                          onSelectItem: l,
                        }),
                      y.type === "grid" &&
                        K.jsx(XE, {
                          data: y,
                          pageRef: (S) => {
                            f.current[F] = S;
                          },
                          onUpdatePage: g,
                          onUpdateItem: C,
                          onDeleteItem: d,
                          selectedItemId: a,
                          onSelectItem: l,
                          onAddPhoto: (S) => addMedia(S, "photo"),
                        }),
                      y.type === "back" &&
                        K.jsx(JE, {
                          data: y,
                          dateStr:
                            ((I = A.find((S) => S.type === "cover")) == null
                              ? void 0
                              : I.date) || "",
                          pageRef: (S) => {
                            f.current[F] = S;
                          },
                          onUpdatePage: g,
                          onUpdateItem: C,
                          onDeleteItem: d,
                          selectedItemId: a,
                          onSelectItem: l,
                        }),
                    ],
                  },
                  y.id,
                );
              }),
            }),
            K.jsx("button", {
              onClick: () => r((y) => Math.min(A.length - 1, y + 1)),
              "aria-label": "下一頁",
              disabled: u || t === A.length - 1,
              className:
                "absolute right-1 md:right-10 p-3 rounded-full bg-white shadow-lg disabled:opacity-30 z-30 hover:scale-110 transition",
              children: K.jsx(DE, {}),
            }),
          ],
        }),
        K.jsxs("div", {
          className:
            "fixed bottom-6 bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-sm text-sm font-sans font-bold text-ink/60",
          "aria-live":"polite", children: ["第 ", t + 1, " 頁，共 ", A.length, " 頁"],
        }),
        K.jsx("p",{className:"guide",children:["點標題修改，選「照片與貼紙」加入旅途照片。","點文字寫遊記，貼紙可用手指拖曳。","點照片下方寫說明，第五張自動加頁。","點文字寫結語，匯出可預覽每一頁。"][["cover","journal","grid","back"].indexOf(h.type)]}),
        K.jsx(qE, {
          isOpen: n,
          onClose: () => i(!1),
          onAddSticker: (y) => addMedia(y, "sticker"),
          onAddPhoto: (y) => addMedia(y, "photo"),
        }),
        K.jsx(ex, {
          isOpen: s,
          onClose: () => o(!1),
          currentPattern: Q,
          onUpdatePattern: p,
        }),
      ],
    });
  },
  Iv = document.getElementById("root");
if (!Iv) throw new Error("Failed to find the root element");
const _H = Wl.createRoot(Iv);
_H.render(K.jsx(Wv.StrictMode, { children: K.jsx(LH, {}) }));
