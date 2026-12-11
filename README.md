# MadrasaHub

Next.js (App Router) + React + Node.js API routes + MongoDB (Mongoose).

## Chalane ka tareeqa
1. Node.js 20.9 ya naya, aur MongoDB (local ya MongoDB Atlas) chahiye.
2. `npm install`
3. `.env.example` ko `.env.local` ke naam se copy karein aur sab values bharein.
   Secret banane ke liye: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
4. `npm run dev` phir http://localhost:3000

## Roles
| Role | Kya kar sakta hai |
|---|---|
| Super Admin | Tamam madaris, un ke admin aur classes dekhna; madrasa enable/disable. `.env.local` ke email/password se login. Pehli login par account banta hai. |
| Admin | `/register` se madrasa banata hai; classes (teacher ke saath), students aur users manage karta hai. |
| User | Admin banata hai; apne madrasa ki classes aur students sirf dekh sakta hai. |

Madrasa disable karne par us ke admin aur users ki access foran band ho jati hai.
Naya madrasa register hote hi enabled hota hai.

Super Admin ban jane ke baad `.env.local` mein password badalne se purana password nahi badalta.

## Live karne se pehle
Login par rate limiting, email verification aur password reset abhi shamil nahi.
