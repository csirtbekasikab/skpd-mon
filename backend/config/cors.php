    <?php

    return [

        /*
        |--------------------------------------------------------------------------
        | Cross-Origin Resource Sharing (CORS) Configuration
        |--------------------------------------------------------------------------
        */

        'paths' => ['api/*', 'sanctum/csrf-cookie'],

        'allowed_methods' => ['*'],

        'allowed_origins' => [
            'http://localhost:3001',  // admin-frontend local
            'http://localhost:3002',  // penilai-frontend local
            'http://localhost:3003',  // peserta-frontend local
            'https://skpd-emonev.dev-app-tes.cloud',   // peserta production
            'https://admin-emonev.dev-app-tes.cloud',   // admin production
            'https://penilai-emonev.dev-app-tes.cloud', // penilai production
            'https://emonev.dev-app-tes.cloud',          // public portal
        ],

        'allowed_origins_patterns' => [],

        'allowed_headers' => ['*'],

        'exposed_headers' => [],

        'max_age' => 0,

        'supports_credentials' => true,

    ];
