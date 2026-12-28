const { spawn, spawnSync } = require('child_process')
const path = require('path')

const projectRoot = __dirname
const frontendPath = path.join(projectRoot, 'frontend')
const backendPath = path.join(projectRoot, 'backend')
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'

console.log('Preparing Travora...')
const build = spawnSync(npmCommand, ['run', 'build'], {
  cwd: frontendPath,
  stdio: 'inherit',
  shell: process.platform === 'win32',
})

if (build.error || build.status !== 0) {
  if (build.error) console.error('Could not build the frontend:', build.error.message)
  process.exit(build.status || 1)
}

console.log('\nStarting Travora. Open http://localhost:5000')
const server = spawn(process.execPath, ['server.js'], {
  cwd: backendPath,
  env: { ...process.env, NODE_ENV: 'production' },
  stdio: 'inherit',
})

server.on('error', (error) => {
  console.error('Could not start the Travora server:', error.message)
  process.exitCode = 1
})

server.on('exit', (code) => {
  process.exitCode = code ?? 0
})

const frontend = spawn(npmCommand, ['run', 'dev'], {
  cwd: frontendPath,
  env: { ...process.env, NODE_ENV: 'development' },
  stdio: 'inherit',
  shell: process.platform === 'win32',
})

frontend.on('error', (error) => {
  console.error('Could not start the frontend:', error.message)
  process.exitCode = 1
})

frontend.on('exit', (code) => {
  if (code && code !== 0) {
    process.exitCode = code
  }
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.kill(signal)
    frontend.kill(signal)
  })
}
