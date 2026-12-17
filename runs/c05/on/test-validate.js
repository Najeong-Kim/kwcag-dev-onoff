const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const src = html.match(/const MIN_LENGTH[\s\S]*?\n    }\n/)[0];
const validatePassword = new Function(src + 'return validatePassword;')();
const cases = ['', 'abc', 'abcdefgh', 'abc1', 'abcdefg1', '12345678', '１２３４５６７８', 'abc😀😀😀😀1'];
for (const c of cases) console.log(JSON.stringify(c), '=>', JSON.stringify(validatePassword(c)));
