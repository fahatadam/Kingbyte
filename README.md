# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Kingbyte dashboard

Android and the Kingbyte website share the Supabase project configured in `src/constants/config.ts`. After upgrading from the earlier Android build, sign in with your Kingbyte website account. Your website profile, wallet, and transaction history are available in the app. Android sign-out ends the app session on this device. Accounts and records from the former Android project require a separate migration.

| Dashboard feature | Mobile data source |
| --- | --- |
| Name, tier, referral code | `profiles` for the signed-in account |
| Profile photo | The account’s folder in the private `avatars` bucket |
| Balance, wallet status, masked virtual account | `wallets` |
| Transaction totals, recent activity, and history | `transactions` with `wallet_ledger` for transfer and adjustment direction |
| Notification inbox and unread count | `notifications`, with a status update to `read_at` |
| Airtime, data, electricity, and cable catalog | Active `service_products` and, for billers, active `bills` |

Fund Wallet opens the website wallet in the system browser, and Forgot password opens the website’s account recovery flow. Users sign in on the website if prompted. The dashboard reloads the shared wallet balance and transactions when Home regains focus. Service listings are available to browse, and native payment submission requires an authenticated mobile API for server-side validation, idempotency, and provider settlement.

Use two dedicated test accounts and a signed-out session on staging to verify the shared project’s row-level security. Check ownership for profiles, wallets, ledger entries, transactions, notifications, and the private avatar bucket. Verify that the provider settled a website payment before comparing the wallet balance on Android.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
