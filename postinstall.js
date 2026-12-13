const { readFile, writeFile } = require('node:fs/promises')
const { dirname, join } = require('node:path')

async function installMapsWebStub() {
  const packagePath = require.resolve('react-native-maps/package.json')
  const pkg = JSON.parse(await readFile(packagePath, 'utf8'))
  const nativeEntry = pkg['react-native'] ?? pkg.main
  const webEntry = nativeEntry.replace(/\.[cm]?[jt]sx?$/, '') + '.web.js'

  await writeFile(join(dirname(packagePath), webEntry), 'module.exports = {}\n')
  pkg['react-native'] = nativeEntry
  pkg.main = webEntry
  await writeFile(packagePath, JSON.stringify(pkg, null, 2) + '\n')
}

// Stack 6 only used these handles to tell the removed interaction scheduler
// that a transition was running. Animation and gesture callbacks stay intact.
async function patchStackTransitions() {
  const packagePath = require.resolve('@react-navigation/stack/package.json')
  const { version } = JSON.parse(await readFile(packagePath, 'utf8'))
  if (!version.startsWith('6.')) return

  for (const file of ['src/views/Stack/Card.tsx', 'lib/module/views/Stack/Card.js', 'lib/commonjs/views/Stack/Card.js']) {
    const path = join(dirname(packagePath), file)
    const original = await readFile(path, 'utf8')
    if (!original.includes('InteractionManager')) continue

    const patched = original
      .replace(/^  InteractionManager,\r?\n/m, '')
      .replace('InteractionManager, ', '')
      .replace(/^  private interactionHandle:.*\r?\n/m, '')
      .replace(/^  (?:private )?handle(?:Start|End)Interaction = \(\) => \{[\s\S]*?^  \};\r?\n/gm, '')
      .replace(/^ +this\.handle(?:Start|End)Interaction\(\);\r?\n/gm, '')

    if (/InteractionManager|interactionHandle|handle(?:Start|End)Interaction/.test(patched)) {
      throw new Error(`Unexpected React Navigation Stack ${version} transition implementation in ${file}`)
    }
    await writeFile(path, patched)
  }
}

async function postinstall() {
  await installMapsWebStub()
  await patchStackTransitions()
}

postinstall().catch(error => {
  console.error('[postinstall]', error)
  process.exitCode = 1
})
