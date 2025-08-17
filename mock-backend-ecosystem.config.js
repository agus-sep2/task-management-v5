module.exports = {
  apps: [
    {
      name: 'mock-backend',
      script: 'mock-backend-server.js',
      cwd: '/home/user/webapp',
      env: {
        NODE_ENV: 'development'
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      error_file: './logs/mock-err.log',
      out_file: './logs/mock-out.log',
      log_file: './logs/mock-combined.log',
      time: true
    }
  ]
};