# Empty Starterkit

## Quick Start

You can use the starterkit to create a new project from scratch or to clone an existing project. You can use it with your vibe coding tools as well. Stick to the rules defined below to make this run in a container environment in EY Fabric.

### Using Make (Recommended)

```bash
# Show all available commands
make

# Run locally with Python HTTP server
make run

# Build and run with Docker
make docker-build && make docker-run

# Show detailed information
make info
```

### Using Docker Directly

```bash
# Build Docker image
docker build -t fabric-starterkit-empty .

# Run container
docker run -p 5005:8080 fabric-starterkit-empty
```


## Purpose

The purpose of this template is to provide a repository that contains the basic CI/CD pipeline logic to
hook into the Fabric platform software development lifecycle. However, this template does not have any
opinion on what language should be used or how the code should be structured.

The template does include a basic Dockerfile and nginx configuration so that the first build of the project
generates a deployable artifact that can be viewed in the development environment. The expectation for this template
is that the developer will replace the Dockerfile with their own and provide the necessary source code around
it.

## Running the Project in Codespaces

[Codespaces](https://github.com/features/codespaces) is a powerful development environment provided by GitHub that allows you to develop, build, and run your project directly in the cloud. Here's how to launch your project in Codespaces:

1. **Accessing Codespaces:**

    - Navigate to your repository on GitHub.
    - Click ![image](https://github-production-user-asset-6210df.s3.amazonaws.com/140628372/268004620-a41aa75d-a623-4ce3-94bb-172cc73f5002.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAIWNJYAX4CSVEH53A%2F20230922%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20230922T214408Z&X-Amz-Expires=300&X-Amz-Signature=92b53f8fe792cc602b3a965157ad448cd77c10f525f05114053b859b1f537ea2&X-Amz-SignedHeaders=host&actor_id=128686198&key_id=0&repo_id=688794631), and select the plus symbol icon from the dropdown menu.
      ![image](https://github-production-user-asset-6210df.s3.amazonaws.com/140628372/268004258-80dafb35-c667-4feb-9b1a-b999724ba156.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAIWNJYAX4CSVEH53A%2F20230922%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20230922T214507Z&X-Amz-Expires=300&X-Amz-Signature=3fdb6a3c32dce7cb0596a879cf267349c3532d5d5e70da6dd2d0720f18e20b61&X-Amz-SignedHeaders=host&actor_id=128686198&key_id=0&repo_id=688794631)

2. **Initialization:**

   -Once you click the plus icon the codespace will be created and started automatically. Your repository already includes a `devcontainer.json` file located in `.devcontainer/`, which defines the  
   development environment for Codespaces. This file specifies the required dependencies, extensions, and settings for your project.

3. **Accessing Your Codespaces Environment:**

    - You can access your Codespaces environment from anywhere with an internet connection.
        - Open it directly in your web browser.
        - Or, if you prefer, open it in Visual Studio Code by installing the "Codespaces" extension and selecting "Open Codespace" from the command palette.

By following these steps, you can seamlessly develop and test your project in a cloud-based environment using GitHub Codespaces. It's a convenient way to collaborate with others and ensure consistency across different development environments.

## Customizing this repository

### Implementing Dockerfile

The container image is the point of integration into the deployment environment. The minimum requirements for the Dockerfile
are as follows:

- The Dockerfile must listen on port `8080`.
- The Dockerfile user must have a name and id of `10000`. The user should be part of the `root` group.
- The Dockerfile must use a multi-stage build to create the smallest possible image.

Replace the Dockerfile with the contents required for your project.

### Updating the CI/CD pipeline

The default CI/CD pipeline included in this template in the `.github/workflows` directory is a basic one that will
build and push a docker image to a container registry. However, since the logic required to run unit tests and generate the
code coverage report is specific to the language used, the developer will need to update the pipeline to one that matches
the chosen language. Language-specific CI/CD pipeline templates have been provided in the 
`.github/workflows/templates` directory.

To use these templates, the developer will need to replace the current workflows with the appropriate ones from
the `.github/workflows/templates` directory.

### Managing GitHub variables and secrets

The CI/CD pipelines logic runs in GitHub Actions and requires a few variables and secrets to be defined in the repository.
These values will be initially populated through the Fabric Create Application process. However, if a repository is created
outside of that process or if the developer wishes to update the values, a script has been provided to set/update the values
in the repository.

The steps to use the script are as follows:

1. Copy the `.env.template` file to `.env`
2. Update the values in the `.env` file. The following subsections provide instructions to retrieve the values.
3. Run the script: `./scripts/configure-gh-workflows.sh --env-file .env` (if the values already exist, include the `--force` flag to overwrite the values)

#### SonarQube values

The values for these variables can be found in the SonarQube UI. From Fabric, select "Licenses" then click on the 
"Open in portal" link associated with SonarQube.

- `SONAR_HOST_URL` - This is url of the SonarQube instance.
- `SONAR_TOKEN` - Click on the avatar icon (your initials) in the top right corner, select "My Account", click on the "Security" tab, and generate a new token.

#### Fabric values

- `FABRIC_APPLICATION_API_URL` - This value will always be "https://api.eyfabric.ey.com/fabric/application-api/v2/applications"
- `TENANT_ID` - This value will always be "5b973f99-77df-4beb-b27d-aa0c70b8482c"
- `FABRIC_APPLICATION_ID` - This value comes from Fabric.

#### JFrog values

The values for these variables can be found in the JFrog UI. From Fabric, select "Licenses" then click on the 
"Open in portal" link associated with JFrog. Click on the "Artifacts" menu on the left menu

- `JFROG_DOCKER_REGISTRY_SERVER_NAME_EY` - Click on the "...-docker-ey" repository, click "Set me up" button in the top right, click on the "Pull" tab, and copy the base url in the pull command (e.g. the value before "/<DOCKER_IMAGE>:<DOCKER_TAG>")
- `JFROG_HELM_REPO_URL_EY` - Click on the "...-helm-ey" repository, click "Set me up" button in the top right, click on the "Upload" tab, and copy the base url in the upload command (e.g. the value before "/<TARGET_FILE_PATH>")
- `JFROG_GENERIC_REPO_URL_EY` - Click on the "...-generic-ey" repository, click "Set me up" button in the top right, click on the "Deploy" tab, and copy the base url in the upload command (e.g. the value before "/<TARGET_FILE_PATH>")
- `JFROG_DOCKER_REGISTRY_SERVER_NAME_DEV` - Click on the "...-docker-dev" repository, click "Set me up" button in the top right, click on the "Pull" tab, and copy the base url in the pull command (e.g. the value before "/<DOCKER_IMAGE>:<DOCKER_TAG>")
- `JFROG_HELM_REPO_URL_DEV` - Click on the "...-helm-dev" repository, click "Set me up" button in the top right, click on the "Upload" tab, and copy the base url in the upload command (e.g. the value before "/<TARGET_FILE_PATH>")
- `JFROG_GENERIC_REPO_URL_DEV` - Click on the "...-generic-dev" repository, click "Set me up" button in the top right, click on the "Deploy" tab, and copy the base url in the upload command (e.g. the value before "/<TARGET_FILE_PATH>")
- `JF_URL` - This is the base url for the JFrog instance.
- `JF_USER` - This is your email address.
- `JF_PASS` - This value is shown when you select one of the repositories (e.g. "...-docker-dev"), clicking the "Set me up" button in the top right corner, then clicking "Generate Token & Create Instructions".

#### GitHub values

The `GH_TOKEN` value is used to interact with the GitHub API. Create a classic token with permissions to write to the repository, create and merge pull requests, and create releases. 

- `GH_TOKEN` - The value is your personal access token. To generate a token, go to https://github.com/settings/tokens and generate a new token.
