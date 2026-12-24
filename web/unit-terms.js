(() => {
 const original=window.lexLine;
 const common={
  public:'公开访问，允许其他类调用或使用。',private:'限制访问范围，只供本类内部使用。',final:'只能赋值一次。变量指向的对象仍可能修改内部状态。',class:'声明类，类名后面的花括号包含它的字段和方法。',interface:'声明接口，约定调用方可以使用哪些方法。',record:'定义记录类，Java 根据括号内的组成项生成构造器、访问方法等。',int:'32 位整数类型，用于编号、数量等整数。',long:'64 位整数，适合接收计数等结果。',boolean:'布尔类型，只有 true 和 false 两种取值。',false:'布尔值假，表示条件不成立。',true:'布尔值真，表示条件成立。',null:'空引用，表示没有指向对象。它与空字符串或数字零不同。',var:'局部变量的类型由编译器根据右边的表达式推断。',void:'方法结束后不向调用者返回业务值。',return:'结束当前方法或这层匿名函数，把后面的表达式结果交给调用处。',new:'调用构造器来创建对象。',try:'用花括号框住要执行的逻辑。带圆括号的 try 还会自动关闭其中声明的资源。',finally:'在离开对应的 try 时执行清理逻辑，通常用于释放锁或清除线程变量。',if:'只在圆括号中的条件为真时执行后面的语句或语句块。',else:'当对应的 if 条件不成立时执行。',this:'当前对象。用 this.字段 可以明确区分字段和同名方法参数。',throws:'在方法声明中列出可能交给调用方处理的异常。',throw:'抛出后面的异常对象，中断当前正常执行流程。',extends:'声明继承关系，左侧类型是右侧类型的子类。',static:'成员属于类，可以通过类名访问。',byte:'一个 8 位整数，byte[] 常用来保存一段消息的原始字节。'
 };
 const standard={String:'Java 的字符串类型，适合保存文字。',System:'标准库的系统类，这里用它访问标准输出。',out:'System 提供的标准输出流，通常连接到控制台。',println:'把括号内表达式的值打印出来，然后换行。',Object:'Java 对象的公共父类，允许接收不同具体类型的对象。',Integer:'int 对应的包装类型，可以用在泛型中。',Exception:'Java 中一类异常的父类，直接继承它定义的通常是受检异常。',RuntimeException:'运行时异常基类，调用者不必强制声明或捕获。'};
 const sql={CREATE:'创建数据库对象，这里建立索引。',ON:'用于指定索引所在的表，或指定两个表匹配的条件。',SELECT:'指定结果要返回哪些列或表达式。',FROM:'指出从哪张表开始读取。',WHERE:'限定哪些记录参与查询或更新。',GROUP:'和 BY 组成分组子句，把同组记录合并计算。',BY:'后面跟随分组或排序的列。',LEFT:'LEFT JOIN 保留左表的记录，即使右表没有匹配行。',JOIN:'把两张表按后面的条件进行关联。',AS:'给列、结果表达式或表起一个本条语句使用的别名。',AND:'前后条件需要同时成立。BETWEEN 使用它分隔两个端点。',SET:'指定要设置的值或连接参数。',START:'与 TRANSACTION 一起开启一笔显式事务。',TRANSACTION:'事务，一组需要作为整体处理的语句。',UPDATE:'更新指定表中满足条件的行。',COMMIT:'提交本连接当前事务，让修改生效并结束这笔事务。',INDEX:'索引是一种帮助数据库快速定位记录的结构。',INTO:'指定写入的目标表。',INSERT:'向表中写入新记录。',VALUES:'列出将写入各列的值。',ORDER:'配合 BY 指定输出的排序规则。',LIMIT:'限制返回的行数。',DELETE:'删除指定记录。',UNIQUE:'要求指定键值不重复。'};
 const math={
  '->':'左边列出参数，右边写要运行的表达式或语句块。把这段逻辑交给接收它的方法执行。',
  '*':'执行乘法，计算左右两边数字的乘积。','+':'将两个数字相加。','-':'从左边的值减去右边的值。','==':'判断两边是否相等。这里可用它检测引用是否为 null。','!=':'判断两边是否不相等。','<=':'判断左侧是否小于或等于右侧，结果是布尔值。','>=':'判断左侧是否大于或等于右侧。','?':'条件为真时取问号后的值，否则取冒号后的值。',':':'分隔两种结果，后面的是条件为假时使用的值。','!':'将后面的布尔值取反。','&&':'左侧为真时继续判断右侧，要求两边都成立。','||':'两边满足一个即可。','++':'把数值增加一。','/':'执行除法。','%':'求余数。'
 };
 const pair=(tag,tip,kind='punct')=>({tag,tip,kind});
 const has=(obj,key)=>Object.hasOwn(obj,key);
 function explain(d,id,n,s,prev,next){
  const {terms,vars,lines,language}=d;
  const database=language==='sql';
  const syntax=lines[n-1][2];
  const variable=vars.find(v=>v[0]===s);
  const kind=s.startsWith('@')?'attr':s.startsWith('"')||s.startsWith("'")?'literal':/^\d/.test(s)?'number':database&&/^[A-Z_]+$/.test(s)?'key':/^[A-Z]/.test(s)?'type':next==='('?'call':'variable';
  const explicit=has(terms,n+'.'+s)?terms[n+'.'+s]:has(terms,s)?terms[s]:null;
  if(explicit){
   if(Array.isArray(explicit))return pair(...explicit.slice(0,2),kind);
   return pair(database?'SQL · 本例':kind==='attr'?'框架注解':kind==='type'?'Java · 类型':kind==='call'?'Java · 方法':'自定义名称',explicit,kind);
  }
  if(database&&has(sql,s))return pair('SQL 关键字',sql[s],'key');
  if(s==='class'&&prev==='.')return pair('Java · 类型字面量','取得代表 '+prev+' 这个类型的 Class 对象，供框架读取类型信息。','key');
  if(!database&&has(common,s))return pair('Java 语法',common[s],'key');
  if(!database&&has(standard,s))return pair('Java 标准库',standard[s],kind);
  if(variable)return pair('本例 · '+variable[1],variable[2]+'。右侧的状态区会显示 '+s+' 在当前时刻的取值或状态。',kind);
  if(/^\d/.test(s))return pair(database?'SQL · 数值常量':'Java · 数值常量','这里直接写入数字 '+s+'。'+syntax,'number');
  if(kind==='literal'){
   const raw=s.slice(1,-1);
   if(!raw)return pair('Java · 空字符串','长度是零的字符串对象。这里用它记录查无此书，和 null 不同。','literal');
   if(/^(SELECT|UPDATE|INSERT|DELETE) /i.test(raw))return pair('SQL 字符串',syntax,'literal');
   return pair(database?'SQL · 字符串':'Java · 字符串','引号中的 '+raw+' 是实际文本。'+syntax,'literal');
  }
  if(s.startsWith('/*'))return pair('SQL · 注释','这里标记要在另一个连接中执行的语句。数据库只把注释外的部分当成 SQL。','attr');
  if(s==='.'&&next==='class')return pair('Java · 类型信息','与 class 一起取得类型信息。');
  if(s==='.')return pair(database?'SQL · 限定列':'Java · 成员访问',database?'选取表别名 '+prev+' 对应的列 '+next+'。':'从'+(prev===')'?'前一次调用的结果':prev)+' 访问 '+next+'。');
  if(s==='='&&database)return pair('SQL · 等号','在 SET 中为列或选项指定值，在筛选或连接条件里判断两边的值是否相等。');
  if(s==='=')return pair('Java · 赋值',lines[n-1][0].trim().startsWith('@')?'把右侧的值交给注解中的 '+prev+' 选项。':'先求右边表达式的值，再交给左边的 '+prev+'。');
  if(s==='+'&&['jwt','limit'].includes(id))return pair('Java · 字符串拼接','把左边的文本和右边的值连在一起。数字也会变成文字。');
  if(s==='['||s===']')return pair('Java · 数组','方括号表示一组同类型元素。'+syntax);
  if(s===';'||s===',')return pair(database?'SQL · 标点':'Java · 标点',s===';'?'结束一条完整的'+(database?' SQL 语句。':' Java 语句或声明。'):'分隔并列的参数、字段或选项。'+syntax);
  if(s==='{'||s==='}')return pair('Java · 花括号',s==='{'?'从这里开始一段类、方法或逻辑块。'+syntax:'标记相应代码块结束。'+syntax);
  if(s==='('||s===')')return pair(database?'SQL · 圆括号':'Java · 圆括号',(s==='('? '左括号开始':'右括号结束')+'这一组内容。'+syntax);
  if((s==='<'||s==='>')&&['local','capacity'].includes(id))return pair('Java · 泛型','标明元素的类型。构造器使用空尖括号时由编译器推断。');
  if(has(math,s))return pair(database?'SQL · 运算符':'Java · 运算符',math[s]);
  return pair('本行用法',syntax,kind);
 }
 window.lexLine=(id,n,src)=>{
  if(!unitTerms.has(id))return original(id,n,src);
  const parts=src.match(/\s+|\/\*.*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@?[A-Za-z_$][\w$]*|\d+(?:\.\d+)?[Ll]?|->|::|==|!=|<=|>=|&&|\|\||\+\+|./gu)||[];
  const words=parts.filter(s=>s.trim());
  let j=0;
  return parts.map(s=>{
   if(!s.trim())return {s};
   const k=j++;
   return {s,...explain(unitTerms.get(id),id,n,s,words[k-1],words[k+1])};
  });
 };
})();
