'use strict';
const $ = id => document.getElementById(id);
const portrait = document.documentElement.dataset.mode === 'portrait';
const fields = $('fields');
const values = {};
function choice(key, title, options) {
  const label = document.createElement('label');
  label.textContent = title;
  const select = document.createElement('select');
  select.id = key;
  for (const [text, value] of options) select.add(new Option(text, value));
  label.append(select);
  fields.append(label);
  values[key] = select;
}
const reference = 'A professional, high-resolution profile photo, maintaining the exact facial structure, identity, and key features of the person in the input image.';
const charcoal = 'The subject is wearing a premium, smart casual blazer in charcoal gray.';
const white = 'The subject is wearing a crisp white shirt, navy trousers and brown leather shoes.';
const natural = 'Keep the original clothing, colors, hairstyle and accessories from the input photo.';
const wardrobe = [
  ['炭灰西裝外套',charcoal],['白襯衫與深藍長褲',white],
  ['海軍藍套裝','The subject is wearing an elegant tailored navy suit.'],
  ['米色休閒外套','The subject is wearing a beige linen jacket over a white crew-neck shirt.']
];
const editorial='Create a professional editorial photograph that preserves the facial features, age, hairstyle, glasses and facial hair of the person in the reference image. Keep natural skin detail.';
const tropical=['花襯衫卡其褲','The person wears a turquoise tropical floral shirt, khaki cargo pants, a wristwatch and white sneakers.'];
const backgrounds = [
  ['深酒紅棚景','The background is a solid, deep reddish-purple (dark maroon) studio color.'],
  ['暖灰棚景','Use a warm gray seamless studio backdrop.'],
  ['白色紋理牆','Use a subtly textured white studio wall with delicate shadows.'],
  ['現代辦公室','Use a softly blurred modern office with natural wood and glass.'],
  ['品牌金屬招牌','Place the person to the right of a dark wall with raised brushed brass lettering on the left.'],
  ['線描肖像牆','Place the person on the right, beside a large black line-art portrait of the same person on a light gray wall.'],
  ['落地窗辦公室','Stand beside a floor-to-ceiling office window, with a faint reflection in the glass and softly blurred shelves in the distance.'],
  ['木質書房','Set the scene among walnut bookshelves with soft daylight and warm reading lamps.'],
  ['灰階幾何肖像牆','Place the sitter on the left and a large grayscale faceted illustration of the same face high on the right wall. Use a warm-to-cool gray studio backdrop.'],
  ['黑白插畫牆','Place the subject on the left beside a bold monochrome ink portrait of the same face on the right wall.']
];
const shots = [
  ['胸上半身','Shot from the chest up with ample space above the head (headroom).'],
  ['腰上半身','Frame the subject from the waist up, leaving breathing room above the head.'],
  ['全身入鏡','Show the entire figure from head to shoes, with comfortable margins.'],
  ['臉部特寫','Frame a close portrait from just above the hair to the shoulders, keeping the neckline visible.']
];
if (portrait) {
  choice('preset','攝影風格',[
    ['專業形象照',reference],
    ['品牌人物誌','Create a high-resolution editorial brand portrait of the person in the reference photo. Preserve their identity, age, hairstyle, and facial features.'],
    ['婚紗肖像','Create a graceful bridal portrait with a 50mm lens. Preserve the face, age and hairstyle of the person in the input image. Use soft shimmer eye makeup and nude matte lips.'],
    ...['白襯衫線描牆','窗邊西裝','白Ｔ休閒全身','書房閱讀','沉思站姿','灰階幾何肖像','黑白插畫牆','花襯衫棚拍','蝴蝶結襯衫','蕾絲婚紗特寫','品牌招牌合照'].map(label=>[label,editorial])
  ]);
  choice('outfit','服裝',[...wardrobe,['白色蕾絲婚紗','The subject wears an off-shoulder white lace bridal gown.'],['沿用原照',natural],
    ['西裝與黑高領','Wear a charcoal wool blazer over a black turtleneck.'],
    ['白Ｔ牛仔褲','Wear a plain white T-shirt, fitted blue jeans and brown leather shoes.'],
    ['針織背心','Wear a beige knit vest over a white shirt with rolled sleeves and dark green trousers.'],
    ['圓點襯衫','Wear a white dotted shirt, forest green trousers and black shoes.'],
    ['灰西裝與針織衫','Wear a light gray suit over a cream knit shirt with black loafers.'],
    ['白襯衫卡其褲','Wear a white shirt, tan chinos and brown shoes.'],tropical,
    ['蝴蝶結襯衫','Wear a white bow-neck blouse tucked into a navy pencil skirt with black pumps.']]);
  choice('scene','背景',backgrounds);
  choice('shot','構圖',shots);
  choice('light','光線',[
    ['明亮柔光','Use bright, airy, and soft diffused studio lighting that gently illuminates the face.'],
    ['側窗自然光','Light the face with soft daylight from a side window and gentle fill on the shadow side.'],
    ['電影輪廓光','Use a large soft key light and a subtle warm rim light for separation.']
  ]);
  choice('pose','姿勢',[
    ['自然呈現',''],['微笑直視','Look directly into the camera with a relaxed smile.'],
    ['側身回望','Turn slightly to the side and look back at the camera.'],
    ['低頭抬眼','Tilt the head slightly downward, lifting the eyes gently toward the lens.'],
    ['交叉站姿','Lean against the wall with hands in pockets and ankles crossed.'],
    ['坐姿閱讀','Sit on a bench holding an open book, turning toward the camera with a gentle smile.'],
    ['托腮微笑','Stand with one arm folded and the opposite hand lightly supporting the chin, smiling.'],
    ['扶手椅坐姿','Sit in a mid-century armchair with legs crossed and a calm, confident gaze.'],
    ['單手扶牆','Extend one hand against the wall with the other in a trouser pocket.'],
    ['側身輕觸招牌','Stand sideways and gently touch the sign with one hand, looking back at the camera with a confident smile.']
  ]);
} else {
  choice('scene','展示情境',[
    ['精品店櫥窗','Show the real person outside a boutique window, touching the glass with one hand and looking at their figure on a display stand inside. Include delicate street reflections and realistic contact shadows.'],
    ['花襯衫櫥窗','Place the real person on the left outside a black-framed toy shop window, smiling with ankles crossed and one hand on the frame. Place a large matching figurine on the right behind glass among toy boxes. Add faint city reflections.'],
    ['玩具店門口','Show a person standing with hands in pockets by an open toy store entrance. Place a matching figurine on a display base alongside the person. Use warm spotlights and receding shelves.'],
    ['花裙精品櫥窗','Show the person smiling at the camera on the right, one hand gently touching the glass. Display the matching figurine on the left behind glass in an elegant fashion boutique. Include realistic city reflections and a sunlit sidewalk.'],
    ['白襯衫櫥窗','Place the smiling person on the left, a hand raised toward a sunlit shop window. On the right, place an oversized matching figurine on a white display plinth behind reflective glass.'],
    ['牛仔外套櫥窗','Place the person to the left of a warm, illuminated storefront. On the right show a large matching collectible behind the glass on a clear circular stand. Include subtle architectural reflections.'],
    ['黃襯衫金框櫥窗','Place the person on the left of a brass-framed toy shop window, looking toward a matching figurine on the right. Their palm approaches the glass, with a faint reflection of their hand in the window.'],
    ['透明收藏盒','Place the real person beside a miniature of themselves in a premium collector box with a clear front and a fitted insert.'],
    ['掌心小公仔','Show the real person smiling down at a small figurine standing securely on their open palm.'],
    ['工作室合照','Show the real person beside a matching designer figurine on a wood pedestal in a professional studio.']
  ]);
  choice('outfit','真人與公仔穿搭',[
    ['沿用原照',natural],
    ['桃紅上衣花裙','The person wears a fuchsia knit top, a pink floral midi skirt and white sneakers.'],
    ['黃襯衫綠長褲','The person wears an open lemon-yellow shirt over a white tee, teal cargo trousers and white sneakers.'],
    ...wardrobe,tropical,
    ['白襯衫寬褲','Wear a white linen shirt with rolled sleeves, beige wide-leg trousers and white sneakers.'],
    ['牛仔外套','Wear a blue denim jacket over a white hoodie, ivory trousers, a brown leather crossbody bag and chunky white sneakers.']
  ]);
  choice('finish','公仔材質',[
    ['霧面軟膠','matte vinyl with satin highlights'],['亮面樹脂','polished resin with glossy reflections'],['手工陶土','hand-sculpted clay with fine surface texture']
  ]);
  choice('ratio','公仔比例',[['二頭身','two'],['三頭身','three'],['四頭身','four']]);
  choice('light','光線',[
    ['午後陽光','Use warm afternoon sun, soft fill light and realistic shadows.'],
    ['明亮棚燈','Use bright diffused studio lighting with subtle highlights.'],
    ['傍晚暖光','Use dusk light and a warm, softly glowing display light.']
  ]);
  choice('shot','構圖',[['全身同框','Keep both the person and the figure fully in frame, including their shoes.'],['半身同框','Frame the person from the waist up and include the entire figurine.']]);
}
choice('crop','照片比例',[['不指定',''],['直式 4:5','Vertical 4:5 composition.'],['直式 9:16','Vertical 9:16 composition.'],['正方形 1:1','Square 1:1 composition.'],['橫式 16:9','Landscape 16:9 composition.']]);
const brandLabel=document.createElement('label');
brandLabel.textContent='品牌文字（選填）';
const brand=document.createElement('input');
brand.placeholder='品牌或工作室名稱';
brand.maxLength=60;
brand.autocomplete='off';
brandLabel.append(brand);
fields.append(brandLabel);
let turn=0;
function generate() {
  const v=Object.fromEntries(Object.entries(values).map(([k,el])=>[k,el.value]));
  const words=brand.value.trim();
  const sign=words && portrait && [5,8,9].includes(values.scene.selectedIndex)
    ? 'Set the exact text '+JSON.stringify(words)+' directly beneath the illustrated portrait in clean typography. No other lettering.'
    : words ? 'Include the exact text '+JSON.stringify(words)+' on a small, legible sign in the scene. Do not add any other text.' : '';
  const sentences=portrait ? [
    v.preset,v.outfit,v.shot,v.pose,v.light,
    v.scene,sign,
    'Shallow depth of field with exquisite focus on the eyes and soft, beautiful bokeh.',
    'Emphasize crisp detail on the fabric and realistic skin texture.',
    'The overall atmosphere conveys confidence, professionalism, and approachability.',
    'Clean and bright cinematic color grading with subtle warmth and balanced tones.',v.crop
  ] : [
    'Create a photorealistic photograph of one real person and one collectible chibi figurine of that same person. Use the uploaded photo as the identity reference. Keep the real person lifelike, with their original facial structure, age, hairstyle and natural skin texture.',
    v.scene,v.outfit,
    'Match the figure’s hairstyle, facial details, clothing, colors and accessories to the real person. Only the figurine has stylized proportions, standing '+v.ratio+' heads tall with expressive eyes, sculpted hair and a '+v.finish+' finish.',
    v.light,v.shot,sign,v.crop,'Keep faces sharp and reflections subtle. Avoid extra figures, duplicate hands and stray lettering.'
  ];
  $('prompt').textContent=sentences.filter(Boolean).join(' ');
  const original=Object.values(values).every(el=>!el.selectedIndex)&&!words;
  $('kind').textContent=original?(portrait?'原始提示詞':'預設情境'):'自訂版本';
  $('status').textContent='';
  document.querySelector('.hero').style.setProperty('--turn',(turn+=15)+'deg');
}
fields.oninput=e=>{
  if(e.target===values.preset){
    const preset=e.target.selectedIndex;
    // Outfit, background, crop, pose, lighting for each preset.
    const defaults=[
      [0,0,0,0,0],[2,4,1,2,0],[4,2,0,3,0],
      [1,5,2,4,0],[6,6,1,0,1],[7,1,2,4,0],[8,7,1,5,1],
      [9,1,2,6,0],[10,8,2,7,2],[11,9,2,4,0],[12,1,2,8,0],
      [13,1,2,6,0],[4,2,3,1,0],[2,4,1,9,0]
    ][preset];
    ['outfit','scene','shot','pose','light'].forEach((key,i)=>values[key].selectedIndex=defaults[i]);
  }else if(!portrait && e.target===values.scene){
    const outfit=[0,7,7,1,8,9,2][values.scene.selectedIndex];
    if(outfit!==undefined){
      values.outfit.selectedIndex=outfit;
      values.shot.selectedIndex=0;
    }
  }
  generate();
};
fields.onsubmit=e=>e.preventDefault();
$('reset').onclick=()=>{fields.reset();generate()};
$('copy').onclick=async()=>{
  const text=$('prompt').textContent;
  let copied=false;
  try{
    await navigator.clipboard.writeText(text);
    copied=true;
  }catch{
    const range=document.createRange();
    range.selectNodeContents($('prompt'));
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try{copied=document.execCommand('copy')}catch{}
    if(copied) selection.removeAllRanges();
    else $('prompt').scrollIntoView({block:'center'});
  }
  if(text===$('prompt').textContent) $('status').textContent=copied?'已複製，請貼到 Gemini。':'已選取文字，請手動複製。';
};
const photo=$('image');
let previewURL;
function removePhoto(){
  if(previewURL) URL.revokeObjectURL(previewURL);
  previewURL=null;
  photo.removeAttribute('src');
  photo.hidden=$('remove').hidden=true;
  $('pickText').hidden=false;
  $('file').value='';
  $('notice').textContent='照片只在本機預覽，不上傳、不儲存。也可直接製作提示詞。';
}
$('pick').onclick=()=>$('file').click();
$('file').onchange=()=>{
  const file=$('file').files[0];
  if(!file) return;
  removePhoto();
  if(!file.type.startsWith('image/')||file.type==='image/svg+xml'){
    $('notice').textContent='請選取照片，例如 JPG 或 PNG。';
    return;
  }
  previewURL=URL.createObjectURL(file);
  photo.src=previewURL;
};
photo.onload=()=>{
  photo.hidden=$('remove').hidden=false;
  $('pickText').hidden=true;
  $('notice').textContent='這是本機參考照。請在 Gemini 再附上這張照片。';
};
photo.onerror=()=>{
  removePhoto();
  $('notice').textContent='瀏覽器無法預覽此照片，請改用 JPG 或 PNG。';
};
$('remove').onclick=()=>{removePhoto();$('pick').focus()};
window.addEventListener('pagehide',removePhoto);
generate();
