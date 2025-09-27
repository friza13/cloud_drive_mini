module.exports = {
  apps: [{
    name: 'cloud-drive-mini',
    script: 'node_modules/next/dist/bin/next',
    args: 'start -p 4001',
    env: {
      NODE_ENV: 'production',
      PORT: '4001'
    }
  }]
}
