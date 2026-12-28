import globals from 'globals'

const injected = Object.fromEntries(
  ['__QA__','__THEME__','__SURFACES__','__SKY__','__AUDIO__','__SURVEY__','__PORTABLE__'].map(key => [key,'readonly'])
)

export default [
  {ignores:['cities/*/art/**/*.js','dist/**','play/**','test/output/**','test/sg-*-output/**','**/.cache/**','**/node_modules/**']},
  {
    files:['**/*.{js,mjs}'],
    rules:{
      'no-undef':'error',
      'no-use-before-define':['error',{functions:false,classes:false,variables:false}],
      'no-dupe-args':'error',
      'no-dupe-keys':'error',
      'no-dupe-class-members':'error',
      'no-unreachable':'error',
      'no-const-assign':'error',
      'no-func-assign':'error',
      'no-import-assign':'error',
      'no-case-declarations':'error',
      'no-self-assign':'error',
      'no-unsafe-finally':'error',
      'no-async-promise-executor':'error',
      'no-cond-assign':['error','except-parens'],
      'valid-typeof':'error'
    }
  },
  {files:['src/**/*.js','plugins/**/*.js','cities/**/*.js','models/**/*.js'],languageOptions:{globals:{...globals.browser,...injected}}},
  {
    files:['plugins/**/*.js'],
    rules:{
      'no-restricted-globals':['error','localStorage','sessionStorage','indexedDB'],
      'no-restricted-properties':['error',...['localStorage','sessionStorage','indexedDB'].map(property=>({
        property,message:'Access progress via ctx.save or ctx.media.'
      })),...['onBeforeRender','onAfterRender','onBeforeShadow','onAfterShadow'].map(property=>({
        property,message:'Use scoped render passes. Renderer callbacks expose the scene outside your grant.'
      }))]
    }
  },
  {files:['**/*.mjs'],languageOptions:{globals:globals.node}},
  {files:['test/launch.mjs','test/sg-*.js','test/sg-*.mjs','tools/verification/*.mjs','plugins/*/verify.mjs','plugins/*/verify-editions.mjs','tools/studio/*.js'],languageOptions:{globals:globals.browser}},
  {files:['test/sg-*.mjs'],languageOptions:{globals:{qa:'readonly'}}}
]
