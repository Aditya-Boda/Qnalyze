# Qnalyze Deployment Guide

This guide provides step-by-step instructions to deploy the Qnalyze Quantum-Inspired Defect Detection application.

## Prerequisites

1.  **Google Cloud Platform (GCP) Project**:
    - Create a new project in the [GCP Console](https://console.cloud.google.com/).
    - **Enable Billing** for the project.
2.  **Enable APIs**:
    - Go to "APIs & Services" -> "Library".
    - Enable the following APIs:
        - **Vertex AI API** (`aiplatform.googleapis.com`)
        - **Cloud Functions API** (`cloudfunctions.googleapis.com`)
        - **Cloud Build API** (`cloudbuild.googleapis.com`)
        - **Artifact Registry API** (`artifactregistry.googleapis.com`)
        - **BigQuery API** (`bigquery.googleapis.com`)
        - **Firestore API** (`firestore.googleapis.com`)
        - **Cloud Storage API** (`storage.googleapis.com`)
3.  **Local Tools**:
    - [Node.js](https://nodejs.org/) (v18+)
    - [Python](https://www.python.org/) (v3.9+)
    - [Firebase CLI](https://firebase.google.com/docs/cli): `npm install -g firebase-tools`
    - [Google Cloud CLI](https://cloud.google.com/sdk/docs/install): Optional, but helpful.

---

## Part 1: Machine Learning (Vertex AI)

### 1. Train the Model
1.  Navigate to the ML directory:
    ```bash
    cd ml
    ```
2.  Install Python dependencies:
    ```bash
    pip install -r requirements.txt
    ```
3.  Run the training script (this will create a saved model directory):
    ```bash
    python train_model.py
    ```
    *Note: By default, this mock script simulates training. In a real scenario, it would output a SavedModel format to a folder.*

### 2. Upload Model to Cloud Storage
1.  Go to **Cloud Storage** in GCP Console.
2.  Create a new bucket (e.g., `qnalyze-models-[your-project-id]`).
3.  Upload the model files generated in Step 1 to this bucket.

### 3. Deploy to Vertex AI
1.  Go to **Vertex AI** -> **Model Registry**.
2.  Click **Import**.
    - Select "Import from Cloud Storage".
    - Point to the bucket folder where you uploaded the model.
    - Select the TensorFlow version matching your local environment (e.g., 2.15).
3.  Once imported, go to the **Model** details page.
4.  Click **Deploy & Test** -> **Deploy to Endpoint**.
    - Create a new Endpoint (e.g., `qnalyze-defect-endpoint`).
    - Select machine type (e.g., `n1-standard-2`).
    - Click **Deploy**.
5.  **CRITICAL**: Copy the **Endpoint ID** (numerical ID) from the Endpoint details page. You will need this for the Backend.

---

## Part 2: Backend (Firebase Cloud Functions)

### 1. Configure Firebase
1.  Login to Firebase:
    ```bash
    firebase login
    ```
2.  Navigate to the project root:
    ```bash
    cd c:\Qnalyze
    ```
3.  Initialize Firebase (if not already linked):
    ```bash
    firebase init
    ```
    - Select **Functions**, **Firestore**, **Storage**, **Emulators** (optional).
    - Select "Use an existing project" and choose your GCP project.
    - Accept defaults for file names.

### 2. Configure Environment
1.  Open `functions/index.js`.
2.  Update the `ENDPOINT_ID` constant with the ID you copied from Vertex AI.
3.  Update region if different from `us-central1`.

### 3. Deploy Functions
1.  Navigate to functions directory:
    ```bash
    cd functions
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Deploy:
    ```bash
    firebase deploy --only functions
    ```

---

## Part 3: Configuration & Analytics

### 1. Setup Firestore
1.  Go to **Firestore** in console.
2.  Click **Create Database** -> Start in **Native Mode**.
3.  Choose a location (e.g., `us-central1`).
4.  Create a collection named `predictions` (optional, code will auto-create).

### 2. Setup BigQuery
1.  Go to **BigQuery** in console.
2.  Click the three dots next to your project ID -> **Create Dataset**.
    - ID: `qnalyze_analytics`
    - Location: `US (multiple regions in United States)`
3.  Open the dataset and click **Create Table**.
    - Table: `defect_logs`
    - Schema: Add fields manually or "Edit as Text":
      ```
      image_id:STRING,
      defect_label:STRING,
      confidence_score:FLOAT,
      timestamp:TIMESTAMP,
      user_id:STRING
      ```

---

## Part 4: Frontend (React)

### 1. Configure Firebase in React
1.  Go to Project Settings in Firebase Console.
2.  Under "Your apps", select the Web app (create one if needed).
3.  Copy the `firebaseConfig` object.
4.  Paste it into `frontend/src/firebase.js`.

### 2. Build and Deploy
1.  Navigate to frontend:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Build the project:
    ```bash
    npm run build
    ```
4.  Initialize Hosting (if not done):
    ```bash
    firebase init hosting
    ```
    - Public directory: `dist` (Vite's default)
    - Rewrite all URLs to index.html: **Yes**
5.  Deploy:
    ```bash
    firebase deploy --only hosting
    ```

## Success!
Your application is now live.
- **Frontend URL**: Provided by Firebase Hosting (e.g., `https://[project-id].web.app`)
- **Backend**: Cloud Functions trigger automatically on storage uploads.
- **Analytics**: Data populates in BigQuery after inspections.
