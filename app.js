const forms = ['1NF','2NF','3NF','BCNF','4NF'];
const lessons = [
  {
    title:'列表放进一格', level:'入门 · 原子性', schema:'学生联系方式（学号，姓名，联系电话）',
    context:'一名学生在表中占一行。「联系电话」存放可独立查询的多个号码，系统把它当作列表处理。',
    sample:['S01','林同学','[025-5550101, 139-0000-0001]'],
    columns:['学号','姓名','联系电话'], deps:['学号 → 姓名、联系电话（按整条记录）'],
    choices:['{学号}','{姓名}','{学号，姓名}'], keys:[0],
    keyNote:'按题设，学号唯一标识整条记录。这个标识分析先于 1NF 检查。',
    top:-1, why:['联系电话是可拆分的号码列表，违反此题的原子性要求。可拆为学生表和一行一个号码的学生电话表。']
  },
  {
    title:'选课成绩', level:'基础 · 部分依赖', schema:'选课（学号，课程号，姓名，成绩）',
    context:'每个单元格存一个值。每位学生每门课程恰有一条成绩记录。',
    columns:['学号','课程号','姓名','成绩'], deps:['学号 → 姓名','学号、课程号 → 成绩'],
    choices:['{学号}','{课程号}','{学号，课程号}','{学号，课程号，成绩}'], keys:[2],
    keyNote:'学号和课程号都不能从其他属性推出，两者合起来能推出姓名和成绩。',
    dependency:{options:['学号 → 姓名是部分依赖','学号、课程号 → 成绩是部分依赖','存在经非超码中间属性到非主属性的传递依赖','两类依赖均不存在'], answers:[0], note:'学号是候选码的真子集，姓名是非主属性，因此姓名部分依赖于候选码。成绩需要完整的候选码。'},
    top:0, why:['每格都是原子值。','学号 → 姓名使非主属性姓名部分依赖于候选码。']
  },
  {
    title:'学生与院系', level:'基础 · 传递依赖', schema:'学生（学号，院系号，院系名）',
    context:'所有字段存原子值。每名学生隶属一个院系，每个院系号对应一个院系名。',
    columns:['学号','院系号','院系名'], deps:['学号 → 院系号','院系号 → 院系名'],
    choices:['{学号}','{院系号}','{院系名}','{学号，院系号}'], keys:[0],
    keyNote:'学号可沿依赖链推出全部属性，且空集无法推出学号。',
    dependency:{options:['院系号 → 院系名导致部分依赖','院系名经院系号传递依赖于学号','两类依赖均不存在'], answers:[1], note:'学号 → 院系号 → 院系名。院系号无法推出学号，因此它不是超码。'},
    top:1, why:['属性值均为原子值。','候选码只有学号，空集不决定任何属性，因而没有到非主属性的部分依赖。','院系号不是超码，右侧院系名也不是主属性，违反 3NF。']
  },
  {
    title:'学生、课程与导师', level:'进阶 · 3NF 与 BCNF', schema:'辅导（学号，课程号，导师号）',
    context:'所有字段存原子值。每位学生在一门课上对应一位导师，每位导师只辅导一门课程。',
    columns:['学号','课程号','导师号'], deps:['学号、课程号 → 导师号','导师号 → 课程号'],
    choices:['{学号，课程号}','{学号，导师号}','{导师号}','{课程号，导师号}'], keys:[0,1],
    keyNote:'学号必须出现。配课程号可推出导师号，配导师号可推出课程号，两组都最小。',
    dependency:{options:['课程号对 {学号，导师号} 存在部分依赖','课程号是非主属性','存在到非主属性的部分依赖或传递依赖'], answers:[0], note:'导师号是候选码 {学号，导师号} 的真子集，能推出课程号。课程号也是主属性，因此这条部分依赖不触犯 2NF。'},
    top:2, why:['属性值均为原子值。','三个属性都属于某个候选码，因此没有违反 2NF 的非主属性。','列出的函数依赖右侧均为主属性，满足 3NF。','导师号 → 课程号是非平凡函数依赖，但导师号不能决定学号，因而不是超码。']
  },
  {
    title:'学生的语言与爱好', level:'进阶 · 多值依赖', schema:'学生特长（学号，语言，爱好）',
    context:'字段值均为原子值。同一学生的语言与爱好独立组合，每个语言–爱好组合各占一行。题设无非平凡函数依赖。',
    columns:['学号','语言','爱好'], deps:['学号 ↠ 语言','学号 ↠ 爱好'],
    sampleRows:[['S01','英语','绘画'],['S01','英语','游泳'],['S01','日语','绘画'],['S01','日语','游泳']],
    choices:['{学号}','{学号，语言}','{学号，爱好}','{学号，语言，爱好}'], keys:[3],
    keyNote:'没有非平凡函数依赖，任何真子集的闭包都不包含全部属性。多值依赖不意味着语言或爱好取唯一值。',
    top:3, why:['每行每列都是单值。','没有非平凡函数依赖，且所有属性都是主属性。','没有违反 3NF 的函数依赖。','没有非平凡函数依赖，BCNF 的条件成立。','学号 ↠ 语言是非平凡多值依赖，学号不是超码。可无损分解为学生语言（学号，语言）和学生爱好（学号，爱好）。']
  },
  {
    title:'独立建表后的学生语言', level:'综合 · 4NF 与平凡性', schema:'学生语言（学号，语言）',
    context:'一名学生可会多种语言，同一种语言也可由多名学生掌握。每格为原子值，无额外约束。',
    columns:['学号','语言'], deps:['无非平凡函数依赖','学号 ↠ 语言（可由属性全集验证其平凡性）'],
    choices:['{学号}','{语言}','{学号，语言}'], keys:[2],
    keyNote:'学号、语言各自都无法确定另一属性，二者合起来构成唯一候选码。',
    top:4, why:['每格为原子值。','无非平凡函数依赖，且没有非主属性。','无违反 3NF 的函数依赖。','无非平凡函数依赖。','学号与语言的并集覆盖全部属性，因此学号 ↠ 语言是平凡多值依赖。题设没有非平凡多值依赖，满足 4NF。']
  }
];

function questions(lesson) {
  const list = [{
    label:'候选码', prompt:'哪些属性集是候选码？', options:lesson.choices,
    answers:lesson.keys, multiple:true, note:lesson.keyNote
  }];
  if (lesson.dependency) list.push({
    label:'依赖辨析', prompt:'哪些判断正确？', multiple:true,
    ...lesson.dependency
  });
  forms.forEach((label, index) => list.push({
    label, prompt:'这个关系模式满足 ' + label + ' 吗？',
    options:['满足','不满足'], answers:[index <= lesson.top ? 0 : 1],
    note:lesson.why[index] ?? ('在 ' + (forms[lesson.top + 1]) + ' 已发现违例。' + label + ' 要求满足前置范式。')
  }));
  return list;
}

const definitions = [
  ['1NF','按照应用语义，每个属性值是不可再分的单值。','检查是否把多个需独立处理的值塞进一格。'],
  ['2NF','满足 1NF，且每个非主属性完全函数依赖于每个候选码。','检查候选码的真子集能否决定任一非主属性。'],
  ['3NF','对每条非平凡函数依赖 X → A（右侧单属性），X 是超码或 A 是主属性。','先看左侧，再看右侧是否属于任一候选码。'],
  ['BCNF','每条非平凡函数依赖 X → Y 的 X 都是超码。','凡能决定额外属性的属性集，都必须能决定整行。'],
  ['4NF','每条非平凡多值依赖 X ↠ Y 的 X 都是超码。','检查独立的多值事实。若 Y ⊆ X 或 X ∪ Y = R，多值依赖平凡。']
];

const node = id => document.getElementById(id);
let current = 0;
let step = 0;
const state = lessons.map(lesson => questions(lesson).map(() => null));
const checked = (selected, answers) => selected.length === answers.length &&
  answers.every(answer => selected.includes(answer));

function render() {
  const lesson = lessons[current];
  const list = questions(lesson);
  const item = list[step];
  const attempt = state[current][step];
  const completed = state.filter(entries => entries.every(Boolean)).length;
  node('progress').textContent = completed + ' / ' + lessons.length + ' 已练';
  node('meter').style.width = (completed / lessons.length * 100) + '%';
  node('cases').innerHTML = lessons.map(({title,level}, i) =>
    '<button class="case" data-case="' + i + '" aria-current="' + (i === current) + '"><span class="num">' +
    (state[i].every(Boolean) ? '✓' : String(i + 1).padStart(2,'0')) + '</span><span><b>' + title +
    '</b><small>' + level + '</small></span></button>').join('');
  const rows = lesson.sampleRows ?? (lesson.sample ? [lesson.sample] : []);
  node('schema').innerHTML = '<div class="metadata">' + lesson.level + '</div><h2>' + lesson.title +
    '</h2><div class="relation">' + lesson.schema + '</div><p>' + lesson.context +
    '</p><div class="metadata">已知依赖</div><div class="deps">' +
    lesson.deps.map(dep => '<span class="dep">' + dep + '</span>').join('') + '</div>' +
    (rows.length ? '<div class="sample"><table aria-label="示例数据"><thead><tr>' +
    lesson.columns.map(col => '<th scope="col">' + col + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(row => '<tr>' + row.map(value => '<td>' + value + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>' : '');
  node('route').innerHTML = list.map(({label}, i) => '<button class="route-item" data-step="' + i +
    '" aria-current="' + (i === step ? 'step' : 'false') + '"><span>' + label + '</span><span>' +
    (state[current][i] ? '✓' : '') + '</span></button>').join('');
  node('quiz').innerHTML = '<div class="step">第 ' + (step + 1) + ' / ' + list.length + ' 步 · ' + item.label +
    '</div><h2 id="question" tabindex="-1">' + item.prompt +
    '</h2><form id="answer-form" aria-labelledby="question"><div class="metadata">' +
    (item.multiple ? '可多选，请选出所有正确项。' : '请选择一项。') +
    '</div><div class="options">' + item.options.map((option, i) =>
      '<label class="option"><input name="answer" type="' + (item.multiple ? 'checkbox' : 'radio') +
      '" value="' + i + '"' + (attempt?.includes(i) ? ' checked' : '') + '>' + option + '</label>').join('') +
    '</div><div id="feedback" role="status" aria-live="polite"></div><div class="actions">' +
    '<button class="primary" type="submit">检查答案</button>' +
    (step ? '<button type="button" class="secondary" data-step="' + (step - 1) + '">上一步</button>' : '') +
    (step < list.length - 1 ? '<button type="button" class="secondary" data-step="' + (step + 1) + '">下一步</button>' :
    (current < lessons.length - 1 ? '<button type="button" class="secondary" data-case="' + (current + 1) + '">下一题</button>' :
    '<button type="button" class="secondary" data-page="reference">查看速查</button>')) + '</div></form>';
  if (attempt) showFeedback(item, attempt);
}

function showFeedback(item, selected) {
  const feedback = node('feedback');
  if (!selected.length) {
    feedback.className = 'feedback retry';
    feedback.textContent = '请先选择答案。';
    return;
  }
  const correct = checked(selected, item.answers);
  feedback.className = 'feedback' + (correct ? '' : ' retry');
  const lesson = lessons[current];
  const result = step === questions(lesson).length - 1
    ? '<br><strong>最高范式</strong> ' + (forms[lesson.top] ?? '未达到 1NF') : '';
  feedback.innerHTML = '<strong>' + (correct ? '回答正确' : '再看看题设') + '</strong><br>正确答案：' +
    item.answers.map(i => item.options[i]).join('；') + '<br>' + item.note + result;
}

function showPage(page) {
  ['practice','reference','bcnf'].forEach(id => { node(id).hidden = id !== page; });
  document.querySelectorAll('nav button').forEach(button => {
    button.setAttribute('aria-current', String(button.dataset.page === page));
  });
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.page) {
    showPage(button.dataset.page);
    window.scrollTo(0, 0);
  }
  if (button.dataset.case !== undefined) {
    current = Number(button.dataset.case);
    const unfinished = state[current].findIndex(entry => entry === null);
    step = unfinished < 0 ? 0 : unfinished;
    render();
    node('question').focus();
  }
  if (button.dataset.step !== undefined) {
    step = Number(button.dataset.step);
    render();
    node('question').focus();
  }
});

document.addEventListener('submit', event => {
  if (event.target.id !== 'answer-form') return;
  event.preventDefault();
  const selected = new FormData(event.target).getAll('answer').map(Number);
  if (!selected.length) {
    showFeedback(questions(lessons[current])[step], selected);
    return;
  }
  state[current][step] = selected;
  render();
  node('feedback').tabIndex = -1;
  node('feedback').focus();
});

node('reference').innerHTML = '<h2>范式差异速查</h2><div class="table-wrap"><table><thead><tr><th scope="col">范式</th><th scope="col">判定条件</th><th scope="col">先查什么</th></tr></thead><tbody>' +
  definitions.map(row => '<tr>' + row.map(cell => '<td>' + cell + '</td>').join('') + '</tr>').join('') +
  '</tbody></table></div><p><strong>范式层级</strong> 4NF ⇒ BCNF ⇒ 3NF ⇒ 2NF ⇒ 1NF。</p>' +
  '<p><strong>候选码</strong> 能决定全部属性且按包含关系最小的属性集。<strong>主属性</strong> 属于至少一个候选码的属性。<strong>非平凡函数依赖</strong> X → Y 中有属性属于 Y 但不属于 X。</p>' +
  '<p><strong>属性闭包</strong> 从 X 出发，反复把左侧已包含的依赖的右侧并入，直到不再增加。覆盖全部属性即可判定 X 是超码，再检查能否删去属性以判断其是否为候选码。范式条件作用于依赖闭包，包含可推出的依赖。</p>';

node('bcnf').innerHTML = `
<h2>BCNF 为什么能排除对码的部分依赖和传递依赖？</h2>
<p>BCNF 要求：只要 <code>X → Y</code> 能决定 <code>X</code> 之外的属性，<code>X</code> 就必须能决定整行。</p>
<h3>部分依赖：候选码的真子集无法决定整行</h3>
<p>设 <code>K</code> 是候选码，<code>X ⊊ K</code>。如果 <code>X</code> 能决定整行，<code>K</code> 就失去最小性。因此只要 <code>X → A</code> 且 <code>A ∉ X</code>，这条依赖就违反 BCNF。这个限制也适用于主属性。</p>
<details><summary>用选课关系检查左侧</summary><p>候选码是 {学号，课程号}。学号 → 姓名中的学号是候选码的真子集，无法推出课程号，因此违反 BCNF。</p></details>
<h3>传递依赖：中间决定因素无法决定整行</h3>
<p>设 <code>K → X → A</code>，其中 <code>X</code> 无法推出 <code>K</code>，且 <code>A ∉ X</code>。若 <code>X</code> 是超码，它必能推出 <code>K</code>。所以 <code>X → A</code> 的左侧不是超码，违反 BCNF。</p>
<details><summary>用学生院系关系检查中间项</summary><p>学号 → 院系号 → 院系名。院系号不能推出学号，院系号 → 院系名因此违反 BCNF。</p></details>
<details><summary>如果中间项也能推出原来的码呢？</summary><p>例如 R(A, B, C) 中 A → B、B → A、B → C。A 和 B 都是候选码，A → B → C 可以用传递律推出 A → C。各非平凡依赖的左侧仍是超码，关系满足 BCNF。判断传递依赖时，必须检查中间项能否反向推出原码。</p></details>
<details><summary>为什么导师例题能通过 3NF？</summary><p>导师号 → 课程号的右侧是主属性，因为课程号属于候选码 {学号，课程号}，所以符合 3NF 的主属性条件。BCNF 另要求左侧是超码，导师号无法决定学号。</p><button class="secondary" data-page="practice">返回练习</button></details>`;

showPage('practice');
render();
