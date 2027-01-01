# Smart Parking App

Find a parking spot in Mumbai on a live map, see which slots are free, and book one now or for later. An ESP32 board with a distance sensor reports whether a real slot is occupied, and the app updates on its own.

## Features

- Map of 100 parking locations across Mumbai
- Slot grid with live status for the slot that has a sensor
- Park now, or book ahead for a date and time
- Sign up and sign in with email
- Booking history and a profile with your vehicle number

## How it works

```mermaid
flowchart LR
    S[HC-SR04 distance sensor] --> E[ESP32 board]
    E -->|WiFi| R[(Firebase Realtime Database)]
    R -->|live slot status| A[Next.js app]
    U[Driver] --> A
    A -->|sign in| F[Firebase Authentication]
    A <-->|bookings and profiles| D[(Cloud Firestore)]
```

### Booking a slot

```mermaid
sequenceDiagram
    actor Driver
    participant App
    participant Firestore
    Driver->>App: Pick a location on the map
    App->>Firestore: Ask which slots are booked
    Firestore-->>App: Active bookings
    Driver->>App: Choose a slot and time
    App->>Firestore: Save the booking
    App-->>Driver: Show the confirmation
```

## Libraries

Everything is listed in `package.json` and installed in one step.

| Library | Used for |
| :-- | :-- |
| Next.js 14, React 18 | The web app |
| TypeScript | Typed code |
| Firebase | Sign-in, bookings and live slot data |
| Leaflet, React Leaflet | The map |
| Tailwind CSS | Styling |
| React Hook Form, Zod | Forms and checks |
| date-fns, sonner, lucide-react | Dates, notifications and icons |

The ESP32 code uses `WiFi.h` and `HTTPClient.h`, which come with the ESP32 board package.

## Start the project

You need [Node.js 18 or newer](https://nodejs.org) and pnpm (`npm install -g pnpm`).

```bash
git clone https://github.com/malharshah04/smart-parking-app.git
cd smart-parking-app
pnpm install
cp .env.local.example .env.local
```

Set up the database below, fill in `.env.local`, then run:

```bash
pnpm dev
```

Open http://localhost:3000.

## Set up the database

1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. Open **Authentication** and turn on **Email/Password**.
3. Create a **Firestore Database** and paste the contents of `firestore.rules` into its **Rules** tab.
4. Create a **Realtime Database**. The app reads the sensor's slot at `parking/p022/A1`.
5. In **Project settings**, add a web app and copy its values into `.env.local`.

The Firestore rules are for a demo. Before real use, limit bookings and profiles to the signed-in user.

### Schema

You don't create these by hand. They appear when someone signs up or books. The parking locations are in the code, not the database.

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : makes
    USERS {
        string uid PK
        string name
        string email
        string phone
        string vehiclePlate
    }
    BOOKINGS {
        string id PK
        string userId
        string parkingId
        string parkingName
        string slotId
        string type "now or prebook"
        string startTime
        number duration "hours"
        number cost
        string status "active, completed or cancelled"
    }
```

### Where each value goes

In the Firebase console, open **Project settings > General > Your apps**. Copy each value into `.env.local`, in the main project folder:

| In Firebase | In `.env.local` |
| :-- | :-- |
| `apiKey` | `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `authDomain` | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `storageBucket` | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `NEXT_PUBLIC_FIREBASE_APP_ID` |
| The address at the top of the Realtime Database page | `NEXT_PUBLIC_FIREBASE_DATABASE_URL` |

Restart `pnpm dev` after you change this file.

### Realtime Database rules

Paste this into **Realtime Database > Rules**. It lets the app read slots and lets the sensor write only its own slot:

```json
{
  "rules": {
    "parking": {
      ".read": true,
      "p022": {
        "A1": { ".write": true }
      }
    }
  }
}
```

The sensor doesn't sign in, so anyone who knows the address could change that one slot. That is fine for a demo, but not for real use.

## Set up the sensor (optional)

1. Wire the HC-SR04: TRIG to GPIO 4, ECHO to GPIO 18. Connect an LED to GPIO 19. The ECHO pin gives 5 V, so use a voltage divider to bring it down to 3.3 V.
2. In `scripts/esp32_sensor`, copy `secrets.example.h` to `secrets.h` and fill in your WiFi and Firebase details.
3. Open `esp32_sensor.ino` in the Arduino IDE, choose your ESP32 board and upload.

A reading under 15 cm counts as occupied.

## Project structure

```
app/          Pages: map, sign in, history, profile
components/   Map, slot grid, booking windows
context/      Sign-in state
hooks/        Firebase reads and live updates
lib/          Firebase setup and parking locations
scripts/      Sensor code and a sample data script
```

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
