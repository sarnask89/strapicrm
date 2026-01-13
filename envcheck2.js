require('dotenv').config(); const env=require('@strapi/utils').env; console.log(env('ADMIN_JWT_SECRET'));
