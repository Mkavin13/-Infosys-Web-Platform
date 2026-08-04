const fs = require('fs');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const generate = require('@babel/generator').default;
const t = require('@babel/types');

const code = fs.readFileSync('src/App.jsx', 'utf-8');

const ast = parser.parse(code, {
  sourceType: 'module',
  plugins: ['jsx']
});

const enTranslations = {};

function cleanString(str) {
  return str.replace(/\s+/g, ' ').trim();
}

function generateKey(str) {
  // Use first 3 words as key
  let words = str.replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/).slice(0, 4).join('_').toLowerCase();
  if (!words) return 'str_' + Math.floor(Math.random() * 100000);
  // Ensure uniqueness
  let key = words;
  let counter = 1;
  while(enTranslations[key] && enTranslations[key] !== str) {
    key = words + '_' + counter++;
  }
  return key;
}

traverse(ast, {
  FunctionDeclaration(path) {
    // Check if function returns JSX or has JSX elements inside
    let hasJSX = false;
    path.traverse({
      JSXElement() {
        hasJSX = true;
      },
      JSXFragment() {
        hasJSX = true;
      }
    });

    if (hasJSX && path.node.id.name !== 'App') {
      // Inject const { t } = useTranslation();
      const body = path.node.body;
      if (body.type === 'BlockStatement') {
        const hasUseTranslation = body.body.some(stmt => 
          stmt.type === 'VariableDeclaration' && 
          stmt.declarations[0].init && 
          stmt.declarations[0].init.type === 'CallExpression' && 
          stmt.declarations[0].init.callee.name === 'useTranslation'
        );
        if (!hasUseTranslation) {
          body.body.unshift(
            t.variableDeclaration('const', [
              t.variableDeclarator(
                t.objectPattern([
                  t.objectProperty(t.identifier('t'), t.identifier('t'), false, true)
                ]),
                t.callExpression(t.identifier('useTranslation'), [])
              )
            ])
          );
        }
      }
    }
  },

  JSXText(path) {
    const text = path.node.value;
    if (!text) return;
    const cleaned = cleanString(text);
    if (cleaned.length > 0 && /[a-zA-Z]/.test(cleaned)) {
      const key = generateKey(cleaned);
      enTranslations[key] = cleaned;
      
      const tCall = t.callExpression(t.identifier('t'), [t.stringLiteral(key)]);
      path.replaceWith(t.jsxExpressionContainer(tCall));
    }
  },

  JSXAttribute(path) {
    const name = path.node.name.name;
    if (['placeholder', 'title', 'aria-label'].includes(name)) {
      const valueNode = path.node.value;
      if (valueNode && valueNode.type === 'StringLiteral') {
        const text = valueNode.value;
        const cleaned = cleanString(text);
        if (cleaned.length > 0 && /[a-zA-Z]/.test(cleaned)) {
          const key = generateKey(cleaned);
          enTranslations[key] = cleaned;
          
          const tCall = t.callExpression(t.identifier('t'), [t.stringLiteral(key)]);
          path.node.value = t.jsxExpressionContainer(tCall);
        }
      }
    }
  }
});

fs.writeFileSync('src/App_new.jsx', generate(ast, {
  retainLines: false,
  compact: false
}).code);
fs.writeFileSync('src/locales/en.json', JSON.stringify(enTranslations, null, 2));

console.log("Translation keys extracted: " + Object.keys(enTranslations).length);
