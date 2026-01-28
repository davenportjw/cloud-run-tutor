# Cloud Run Tutor Curriculum

### Phase 1: Foundation & Deployment
*Goal: Get a container running and understand the basic resource model.*

- **Module 1 (Setup & Prerequisites)**: Prepare your environment for Cloud Run.
  - **1a**: Enable the Cloud Run API.
    `description`: "Enable the run.googleapis.com service to use Cloud Run."
    `learning_point`: "Every Google Cloud service has an API that must be enabled before use. This keeps projects lightweight and secure."
    `validation_cmd`: "gcloud services list --enabled --filter='resource.labels.service_name:run.googleapis.com' --format='value(state)'"
    `expected_output`: "ENABLED"
  - **1b**: Configure gcloud defaults.
    `description`: "Set your default region to 'us-central1'."
    `learning_point`: "Setting defaults saves time. 'us-central1' is a common, low-cost region."
    `validation_cmd`: "gcloud config get-value run/region"
    `expected_output`: "us-central1"

- **Module 2 (First Deployment)**: Deploy a pre-built container image.
  - **2a**: Deploy the 'hello' sample image.
    `description`: "Deploy 'gcr.io/cloudrun/hello' as a service named 'hello-tutor' allowing unauthenticated access."
    `learning_point`: "Cloud Run creates a URL for your service automatically. '--allow-unauthenticated' makes it public."
    `validation_cmd`: "gcloud run services describe hello-tutor --region us-central1 --format='value(status.url)'"
    `validation_check`: "starts_with('https://')"

- **Module 3 (Rapid Deployment)**: Deploy source code directly.
  - **3a**: Create a source directory.
    `description`: "Create a directory named 'quick-deploy' and add a simple 'index.js' or 'main.py' web server file."
    `learning_point`: "Cloud Run can build your source code into a container for you."
    `validation_cmd`: "test -f quick-deploy/index.js || test -f quick-deploy/main.py"
  - **3b**: Deploy from source.
    `description`: "Deploy the 'quick-deploy' folder using 'gcloud run deploy quick-service --source .'"
    `learning_point`: "The '--source' flag triggers Google Cloud Buildpacks/Builds to create your image."
    `validation_cmd`: "gcloud run services describe quick-service --region us-central1 --format='value(status.url)'"
    `validation_check`: "starts_with('https://')"

### Phase 2: Configuration & Management
*Goal: Control how the service runs.*

- **Module 4 (Environment Variables)**: Inject configuration at runtime.
  - **4a**: Update service with an environment variable.
    `description`: "Update 'hello-tutor' to set an env var 'TARGET=Student'."
    `learning_point`: "Environment variables let you configure apps without changing code."
    `validation_cmd`: "gcloud run services describe hello-tutor --region us-central1 --format='value(spec.template.spec.containers[0].env[0].name)'"
    `expected_output`: "TARGET"

- **Module 5 (Concurrency)**: Understand scaling.
  - **5a**: Set concurrency limit.
    `description`: "Update 'hello-tutor' to allow max 80 requests per container."
    `learning_point`: "Concurrency defaults to 80. Higher concurrency saves money; lower concurrency isolates requests."
    `validation_cmd`: "gcloud run services describe hello-tutor --region us-central1 --format='value(spec.template.spec.containerConcurrency)'"
    `expected_output`: "80"
