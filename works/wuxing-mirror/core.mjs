// 五行水鏡計算核心：只做確定性計算，不呼叫 AI、不連網、不儲存。
import {createRequire} from 'module';
import {createCore} from './core-browser.mjs';
export default createCore(createRequire(import.meta.url)('./vendor/lunar.js'));
