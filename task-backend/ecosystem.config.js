module.exports = {
  apps: [
    {
      name: 'task-backend',
      script: './bin/server',
      cwd: '/home/user/webapp/task-backend',
      env: {
        NODE_ENV: 'development',
        PATH: process.env.PATH + ':/usr/local/go/bin'
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time: true
    }
  ]
};