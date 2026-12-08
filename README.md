# SwiftParcel Courier Booking and Tracking

A beginner-friendly React + Express + MongoDB app for booking parcels, tracking their progress, and managing delivery hubs.

## Requirements

- Node.js 20.19 or newer
- MongoDB Community Server or a MongoDB Atlas database

## Setup

1. Start MongoDB. For a local MongoDB install, use `mongodb://127.0.0.1:27017/swiftparcel`.
2. Copy `.env.example` to `backend/.env`, then set `MONGO_URI`, `JWT_SECRET`, and `PORT`. Keep this private file out of Git.
3. In `backend`, run `npm install`, then `npm run seed` to create 11 sample hubs.
4. In `frontend`, copy `.env.example` to `.env` and run `npm install`.
5. Start the API: open a terminal in `backend` and run `npm start` (or `node server.js`).
6. Start the website: open another terminal in `frontend` and run `npm run dev`. Open the URL printed by Vite.
7. Create an account from the login page. Public sign-up always creates a customer account. To test the agent or admin sign-in options, create a customer first, then assign its role directly in MongoDB, for example: `db.Customer.updateOne({ email: "agent@example.com" }, { $set: { role: "agent" } })`. Use `"admin"` instead of `"agent"` for an admin test account. Do not let users choose a privileged role during public sign-up.

The root `.env.example` contains backend settings; `frontend/.env.example` sets `VITE_API_URL`. The API creates the `Customer`, `Hub`, and `Parcel` collections. Customer parcel statuses refresh automatically every 10 seconds. This is status-based tracking, not GPS tracking. The agent panel can advance parcel statuses; the admin panel currently confirms the admin role but does not include management tools.

## API

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/hubs` | Public; cached for 60 seconds |
| PATCH | `/hubs/:id` | Agent |
| POST | `/parcels` | Customer |
| GET | `/parcels` | Agent |
| GET | `/parcels/my` | Customer |
| PATCH | `/parcels/:id/cancel` | Owner |
| PATCH | `/parcels/:id/status` | Agent |

Protected requests use `Authorization: Bearer <token>`. For quick manual tests, register/login in the app, then use the returned token in Postman or Thunder Client.

## API design level

The API reaches Richardson Maturity Model Level 2: it uses resource URLs, HTTP verbs, and status codes such as 201, 400, 401, and 404.
It returns JSON representations but does not include hypermedia links, so it does not reach Level 3.

## Lazy-load bundle measurement

Build both versions with the same dependencies using `cd frontend; npm run build`. The “Before” measurement is the build with `AgentPanel` imported normally; the final build uses `React.lazy` and `Suspense`.

| Build | Main JavaScript bundle | AgentPanel chunk |
| --- | ---: | ---: |
| Before lazy loading | 268.13 kB | Included in main bundle |
| After lazy loading | 271.83 kB | 2.55 kB |

The final build output shows a separate JavaScript chunk for `AgentPanel`, downloaded only when `/agent` is opened. For the required evidence, capture the build output and the browser DevTools Network tab with Slow 3G enabled while opening `/agent`.

## Hub cache response-time measurement

Use Postman to request `GET /api/v1/hubs` three times with `X-Cache: MISS`, then request it three more times with `X-Cache: HIT`. Record each response time below; values are intentionally left unfilled until measured against a running MongoDB instance.

| Cache result | Request 1 (ms) | Request 2 (ms) | Request 3 (ms) | Average (ms) |
| --- | ---: | ---: | ---: | ---: |
| MISS | Pending | Pending | Pending | Pending |
| HIT | Pending | Pending | Pending | Pending |

Cache hits are served from memory instead of querying MongoDB, so they should be faster; use the measurements above to confirm the difference on your setup.

## Multi-instance scaling

With three backend instances, each `node-cache` is separate, so one instance can have stale hub data after another instance changes a hub.
The in-process event emitter also only reaches listeners in the instance that handled the booking; a process restart can lose pending work.
Use Redis for a shared cache and invalidation, and a durable shared queue such as BullMQ or RabbitMQ for notifications.
Keeping cache and background jobs outside the API instances lets the instances stay stateless and interchangeable behind the load balancer.

## Evidence still to capture for the PDF report

The report should be named `24CE046_SetA_Report.pdf`. Capture the requested screenshots after setting up MongoDB and starting the app: parcel cards/filter, successful parcel booking, a validation or duplicate error, build chunk and Slow 3G network tab, cache MISS/HIT headers, request log before notification completion, and the saved Parcel in MongoDB Compass/Atlas. The timing table above must use your measured Postman values.
=======
# itue301-exam-24CE046-C
