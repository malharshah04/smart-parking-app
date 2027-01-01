# Park: Smart Parking App

Find a free bay in Mumbai and drive into it. The whole screen is a car park seen from above: drag your car into an empty bay, choose how long you stay, and take the ticket. An ESP32 board with a distance sensor can watch a real bay, and the app updates by itself.

## Features

- **Drag to park.** Your car steers as you drag it. You can also tap a bay, or use the keyboard.
- **100 car parks** with up to four floors each, search, and a street map.
- **Now or later.** Arrive within the next 47 hours and stay from 1 to 12 hours.
- **Tickets** that count down, and that you can end or cancel.
- **One real bay.** Bay A1 at Bandra-Kurla Complex shows the live sensor. It checks your car in when it arrives and ends the ticket when it leaves.
- **Works without any setup.** With no keys, the app runs as a demo and saves in your browser.

Only bay A1 can be real. Every other parked car, and every price, is sample data, and the app says so.

## How it works

```mermaid
flowchart LR
    S[HC-SR04 distance sensor] --> E[ESP32 board]
    E -->|WiFi| R[(Realtime Database)]
    R -->|live bay| A[Next.js app]
    U[Driver drags a car into a bay] --> A
    A -->|sign in| F[Firebase Authentication]
    A <-->|tickets and held hours| D[(Cloud Firestore)]
    A -.->|no keys: demo| B[Browser storage]
```

### Booking a bay

```mermaid
sequenceDiagram
    actor Driver
    participant App
    participant Firestore
    App->>Firestore: Which bays are held in these hours?
    Firestore-->>App: Held bays
    Driver->>App: Drags the car into a free bay
    App->>Firestore: Save the ticket and one hold for each hour
    alt Nobody has it
        Firestore-->>App: Saved
        App-->>Driver: Prints the ticket
    else Someone was faster
        Firestore-->>App: Refused
        App-->>Driver: Pick another bay
    end
```

## Libraries

Installed in one step from `package.json`.

| Library | Used for |
| :-- | :-- |
| Next.js 16, React 19 | The web app |
| TypeScript | Typed code |
| Firebase 13 | Sign-in, tickets and the live bay |
| Leaflet | The street map |

The ESP32 code uses `WiFi.h` and `HTTPClient.h`, which come with the ESP32 board package.

## Before you run it

- **Use Node.js 24 or newer.**
- **The demo needs no keys.** Firebase is only for real accounts and the sensor.
- **Publish the new Firebase rules** before you connect it: `firestore.rules` and `database.rules.json`, as shown in [Set up the database](#set-up-the-database). Do this again if you used the first version.

## Start the project

You need [Node.js 24 or newer](https://nodejs.org).

```bash
git clone https://github.com/malharshah04/smart-parking-app.git
cd smart-parking-app
npm install
npm run dev
```

Open http://localhost:3000. The demo works straight away. To use real accounts and the sensor, set up Firebase.

## Set up the database

1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. Open **Authentication > Sign-in method** and turn on **Email/Password**.
3. Create a **Firestore Database**. Open its **Rules** tab, paste everything from `firestore.rules` and press **Publish**.
4. Create a **Realtime Database**. Open its **Rules** tab, paste everything from `database.rules.json` and press **Publish**.
5. Copy the example settings file:

   ```bash
   cp .env.local.example .env.local
   ```

6. Open **Project settings > General > Your apps**, add a web app and copy each value:

| In Firebase | In `.env.local` |
| :-- | :-- |
| `apiKey` | `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `authDomain` | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `storageBucket` | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `NEXT_PUBLIC_FIREBASE_APP_ID` |
| The address at the top of the Realtime Database page | `NEXT_PUBLIC_FIREBASE_DATABASE_URL` |

Restart `npm run dev` after you change this file. It is in `.gitignore`, so it is never uploaded.

If you used the first version of this app, publish the new rules from step 3. The old ones let anyone read and change every booking.

### Schema

You don't create these by hand. They appear when someone signs up or books.

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : makes
    BOOKINGS ||--|{ HOLDS : "one per hour"
    USERS {
        string uid PK
        string name
        string email
        string vehiclePlate
    }
    BOOKINGS {
        string id PK
        string userId
        string parkingId
        string parkingName
        string slotId
        number hour "hours since 1970"
        number duration "hours"
        number cost
        string plate
        string status "active, completed or cancelled"
        boolean arrived
    }
    HOLDS {
        string id PK "car park, bay and hour"
        string parkingId
        string slotId
        number hour
        string userId
        string bookingId
    }
```

The rules let people see only their own tickets and number plate. Everyone can see which bays are held. A hold can be made only once, so the same bay can't be booked twice.

## Set up the sensor (optional)

1. Wire the HC-SR04: TRIG to GPIO 4, ECHO to GPIO 18. Connect an LED to GPIO 19. The ECHO pin gives 5 V, so use a voltage divider to bring it down to 3.3 V.
2. In `scripts/esp32_sensor`, copy `secrets.example.h` to `secrets.h` and fill in your WiFi and Firebase details.
3. Open `esp32_sensor.ino` in the Arduino IDE, choose your ESP32 board and upload.

A reading under 15 cm counts as occupied.

The sensor doesn't sign in, so anyone who knows the address could change that one bay. The rules limit it to `OCCUPIED` or `FREE` and a short distance. That is fine for a demo, but not for a real car park.

## Change it

| To do this | Change this |
| :-- | :-- |
| Add a car park or change a price | `lib/places.ts` |
| Choose which bay has the sensor | `REAL` in `lib/bays.ts`, `SLOT_PATH` in the `.ino` file, and the path in `database.rules.json` |
| Change the floor or the cars | `components/Floor.tsx`, `components/Car.tsx` |
| Change colours | The `:root` line in `app/globals.css` |

## Credits

**Designed and built by [Malhar Shah](https://github.com/malharshah04).**

Street map by [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, shown with Leaflet. Fonts: Big Shoulders Stencil and Barlow, under the SIL Open Font License.

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
