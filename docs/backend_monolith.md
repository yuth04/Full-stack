project-root/
├── server.js
├── config/
│   ├── database.js
│   └── redis.js
├── middleware/
│   ├── apiCors.js
│   ├── authenticate.js
│   ├── authorize.js
│   └── rate-limiters/
│       └── auth-rate-limiter.js
├── routes/
│   └── index.js
├── services/
│   └── mail/
│       └── otpMailer.js
└── modules/
    ├── auth/
    │   ├── repositories/
    │   │   ├── auth.repository.js
    │   │   └── session.repository.js
    │   ├── services/
    │   │   ├── token.service.js
    │   │   ├── token-revocation.service.js
    │   │   ├── session.service.js
    │   │   ├── register-otp.service.js
    │   │   ├── google-auth.service.js
    │   │   └── permission.service.js
    │   ├── auth.constants.js     
    │   ├── auth.controller.js
    │   ├── auth.routes.js
    │   ├── auth.service.js
    │   └── auth.validator.js     
    ├── products/
    └── users/