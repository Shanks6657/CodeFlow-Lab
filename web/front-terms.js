// 仅为本模块的 TS/TSX 片段分词。不能把尖括号一律解读成 Java 泛型。
(() => {
 const previous=window.lexLine;
 const syntax={
  const:'给一个值命名。这个绑定不能再被赋其他值，对象里的属性仍可能改变。',
  function:'定义函数，圆括号里列出接收的参数。React 组件也可以是函数。',
  async:'声明异步函数。它会返回一个 Promise，调用者可以等待它给出结果。',
  await:'等右边的异步操作完成再继续当前函数。等待时浏览器仍能响应其他事件。',
  void:'显式忽略这次调用的返回值。异步工作仍会继续，失败还要单独处理。',
  return:'结束当前函数，将后面的值交给调用者。组件返回的 JSX 描述页面要显示的内容。',
  if:'仅当括号里的条件成立时，才执行紧接着的语句或代码块。',
  null:'明确表示此处没有值。作为组件的返回值时，这个位置不显示内容。',
  true:'布尔值真。',false:'布尔值假。',
  try:'在这里执行可能失败的操作。配合 finally 可保证收尾逻辑得到执行。',
  finally:'无论前面的操作成功、抛错还是提前返回，退出前都会执行这段收尾逻辑。',
  throw:'停止当前正常流程，把错误交给调用方处理。异步函数抛错时返回的 Promise 会失败。',
  new:'调用构造器创建对象，这里用来创建能携带失败信息的错误对象。'
 };
 const react={
  useState:'让组件记住一个值。返回本次渲染的值和更新函数。调用更新函数后，React 会安排后续渲染。',
  useCallback:'在依赖项没变时复用先前的函数引用。它不会替你执行函数。',
  useEffect:'组件提交到页面后，与网络或订阅等外部系统同步。可以返回清理函数，在下一次执行前或卸载时清理。',
  useMemo:'缓存一次计算的结果。依赖改变时重新计算，适合这里的筛选列表。',
  useRef:'在多次渲染之间保留同一个对象。直接修改 current 不会触发重新渲染。'
 };
 const symbols={
  '=>':'箭头函数。左边接收参数，右边给出表达式或要执行的代码块。',
  '===':'严格相等。比较时不会自动把字符串和数字转换成同一种类型。',
  '!==':'严格不相等。两边类型不一致，或者同类型但值不同，条件成立。',
  '!':'将右边的值按真假取反。','||':'左边为真值时返回左边，否则取右边作为默认值。',
  '++':'先对右边的值加 1，再使用更新后的数值。','+':'这里有一侧是字符串，左右两边会拼成一段文本。',
  '.':'从对象上访问一个属性或方法。',';':'结束当前语句。',',':'分隔并列的参数、字段或数组项。',
  '(':'这里开始一组参数或表达式。',')':'到这里结束前面一组参数或表达式。',
  '{':'这里开始一个对象、解构、代码块或 JSX 中的表达式。','}':'结束对应的花括号。'
 };
 const jsx={'<>':'开始一组并列的元素，React 不会为这层分组额外创建网页标签。','</>':'结束这组并列的元素。','</':'开始写结束标签。','/>':'在这里闭合当前标签，它没有嵌套内容。','<':'开始一个页面标签或 React 组件。','>':'结束标签的这一部分。'};
 function explain(def,n,s,prev,next){
  const [src,,note]=def.lines[n-1];
  const tagged=(kind,tag,tip)=>({s,kind,tag,tip});
  const own=Object.hasOwn(def.terms,n+'.'+s)?def.terms[n+'.'+s]:Object.hasOwn(def.terms,s)?def.terms[s]:null;
  const jsxProp=next==='='&&src.includes(s+'={');
  if(own){
   const kind=jsxProp?'attr':/^[A-Z]/.test(s)?'type':next==='('?'call':/^\p{Script=Han}/u.test(s)?'literal':'variable';
   return Array.isArray(own)?tagged(kind,...own):tagged(kind,jsxProp?'JSX · 属性':'本例 · '+(def.language==='tsx'?'TSX':'TypeScript'),own);
  }
  if(Object.hasOwn(react,s))return tagged('call','React · Hook',react[s]);
  if(Object.hasOwn(syntax,s))return tagged('key','JavaScript',syntax[s]);
  if(s==='string')return tagged('type','TypeScript · 类型','字符串类型。这里要求调用方传入一段文本。');
  if(s==='|')return tagged('punct','TypeScript · 联合类型','两种类型都允许。卡片可以是一个对象，也可以暂时为 null。');
  if(s===':')return ['string','Props','ApiResult'].includes(next)
    ?tagged('punct','TypeScript · 类型标注','在冒号右边写明左侧变量或参数应符合的类型。')
    :tagged('punct','对象属性','左边是字段名，右边是交给该字段的值。');
  if(s==='=')return next==='{'&&src.includes(prev+'={')
    ?tagged('punct','JSX · 传值','把花括号中算出的值传给标签或组件的 '+prev+' 属性。')
    :tagged('punct','JavaScript · 赋值','先求右侧的值，再交给左边的变量。'+note);
  if(s==='['||s===']'){
   if(src.includes('split('))return tagged('punct','数组下标','数组从 0 开始计数，[2] 读取第 3 项。');
   if((s==='['?prev==='const':next==='='))return tagged('punct','数组解构','从 useState 返回的数组里依次取出当前值和更新函数。');
   if(s==='['?prev==='Card':next==='>')return tagged('punct','TypeScript · 数组类型','Card[] 表示元素为 Card 的数组。');
   if(src.includes('>([])'))return tagged('punct','数组','创建空数组作为任务列表的初始值。');
   return tagged('punct','React · 依赖列表','列出 React 需要比较的依赖项。'+note);
  }
  if((s==='<'||s==='>')&&/[\w]+<[A-Z]/.test(src))return tagged('punct','TypeScript · 泛型','尖括号里填入类型，用来约束状态或异步结果。运行时仍需核对真实数据。');
  if(Object.hasOwn(jsx,s))return tagged('punct','JSX · 标签',jsx[s]);
  if(/^['"]/.test(s))return tagged('literal','JavaScript · 字符串',s.length===2?'空字符串，长度为 0。':'引号包住的是实际文本。'+note);
  if(/^\d/.test(s))return tagged('number','JavaScript · 数字','这里直接使用数字 '+s+'。'+note);
  if(Object.hasOwn(symbols,s))return tagged('punct','语法符号',symbols[s]+note);
  return tagged('variable','本行用法',note);
 }
 window.lexLine=(id,n,src)=>{
  const def=unitTerms.get(id);
  if(!def||!['ts','tsx'].includes(def.language))return previous(id,n,src);
  const parts=src.match(/\s+|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_$][\w$]*|\p{Script=Han}+|\d+|===|!==|=>|\+\+|\|\||<\/>|<>|<\/|\/>|./gu)||[];
  const words=parts.filter(s=>s.trim());
  let j=0;
  return parts.map(s=>{
   if(!s.trim())return {s};
   const i=j++;
   return explain(def,n,s,words[i-1],words[i+1]);
  });
 };
})();
