Source: <https://mlflow.org/docs/latest/ml/>  
Retrieved: 2026-12-24T14:36:38+00:00

# MLflow: AI Engineering Platform for LLMs, Agents, & Models

MLflow is the largest open source AI engineering platform for agents, LLMs, and ML models. MLflow enables teams of all sizes to debug, evaluate, monitor, and optimize production-quality AI applications while controlling costs and managing access to models and data. With over 30 million monthly downloads, thousands of organizations rely on MLflow each day to ship AI to production with confidence.

MLflow's comprehensive feature set for agents and LLM applications includes production-grade [observability](https://mlflow.org/docs/latest/genai/tracing/), [evaluation](https://mlflow.org/docs/latest/genai/eval-monitor/), [prompt management](https://mlflow.org/docs/latest/genai/prompt-registry/), an [AI Gateway](https://mlflow.org/docs/latest/genai/governance/ai-gateway/) for managing costs and model access, and more. Learn more at [MLflow for LLMs and Agents](https://mlflow.org/docs/latest/genai/).

For machine learning (ML) model development, MLflow provides [experiment tracking](https://mlflow.org/docs/latest/ml/tracking/quickstart/), [model evaluation capabilities](https://mlflow.org/docs/latest/ml/evaluation/), a [production model registry](https://mlflow.org/docs/latest/ml/model-registry/), and [model deployment tools](https://mlflow.org/docs/latest/ml/deployment/).

## Getting Started with MLflow for ML Models

This page covers MLflow's tools for traditional machine learning and deep learning: ML experiment tracking, model versioning, model deployment, and model evaluation. If you're building agents and LLM applications, see [MLflow for LLMs and Agents](https://mlflow.org/docs/latest/genai/).

If this is your first time exploring MLflow for MLOps, the tutorials and guides here are a great place to start.

[

### Quickstart

A quick guide to learn the basics of MLflow for MLOps by training a simple scikit-learn model

Start learning →](https://mlflow.org/docs/latest/ml/getting-started/quickstart/)[

### MLflow for Agents & LLMs

A walkthrough of MLflow's Agent and LLM capabilities, including tracing, evaluation, and prompt management

Start building →](https://mlflow.org/docs/latest/genai/getting-started/connect-environment/)[

### Deep Learning Guide

A hands-on tutorial on how to use MLflow for ML to track deep learning model training with PyTorch

Start training →](https://mlflow.org/docs/latest/ml/getting-started/deep-learning/) 

## MLflow for ML Models: Core Capabilities

MLflow for ML Models provides comprehensive support for traditional machine learning and deep learning workflows. From experiment tracking and model versioning to deployment and monitoring, MLflow streamlines every aspect of the ML lifecycle. Whether you're working with scikit-learn models, training deep neural networks, or managing complex ML pipelines, MLflow provides the tools you need to build reliable, scalable machine learning systems.

Explore the MLflow's machine learning capabilities and integrations below to enhance your ML development workflow!

- Tracking & Experiments
- Model Registry
- Model Deployment
- ML Library Integrations
- Model Evaluation

### Track experiments and manage your ML development

#### Core Features

MLflow Tracking provides comprehensive experiment logging, parameter tracking, metrics visualization, and artifact management.

Key Benefits:

- Experiment Organization: Track and compare multiple model experiments 
- Metric Visualization: Built-in plots and charts for model performance 
- Artifact Storage: Store models, plots, and other files with each run 
- Collaboration: Share experiments and results across teams 

#### Guides

[Getting Started with Tracking](https://mlflow.org/docs/latest/ml/tracking/quickstart/)

[Advanced Tracking Features](https://mlflow.org/docs/latest/ml/tracking/tracking-api/)

[Autologging for Popular Libraries](https://mlflow.org/docs/latest/ml/tracking/autolog/)

### Manage model versions and lifecycle

#### Core Features

MLflow Model Registry provides centralized model versioning, stage management, and model lineage tracking.

Key Benefits:

- Version Control: Track model versions with automatic lineage 
- Stage Management: Promote models through staging, production, and archived stages 
- Collaboration: Team-based model review and approval workflows 
- Model Discovery: Search and discover models across your organization 

#### Guides

[Model Registry Introduction](https://mlflow.org/docs/latest/ml/model-registry/)

### Deploy models to production environments

#### Core Features

MLflow Deployment supports multiple deployment targets including REST APIs, cloud platforms, and edge devices.

Key Benefits:

- Multiple Targets: Deploy to local servers, cloud platforms, or containerized environments 
- Model Serving: Built-in REST API serving with automatic input validation 
- Batch Inference: Support for batch scoring and offline predictions 
- Production Ready: Scalable deployment options for enterprise use 

#### Guides

[Model Deployment Overview](https://mlflow.org/docs/latest/ml/deployment/)

[Local Model Serving](https://mlflow.org/docs/latest/ml/deployment/deploy-model-locally/)

[Cloud Deployment Options](https://mlflow.org/docs/latest/ml/deployment/deploy-model-to-sagemaker/)

[Modal Deployment](https://mlflow.org/docs/latest/ml/deployment/deploy-model-to-modal/)

### Explore Native MLflow ML Library Integrations

[](https://mlflow.org/docs/latest/ml/traditional-ml/sklearn/)

Scikit-learn

[](https://mlflow.org/docs/latest/ml/traditional-ml/xgboost/)

XGBoost

[](https://mlflow.org/docs/latest/ml/deep-learning/tensorflow/)

TensorFlow

[](https://mlflow.org/docs/latest/ml/deep-learning/pytorch/)

PyTorch

[](https://mlflow.org/docs/latest/ml/deep-learning/keras/)

Keras

[](https://mlflow.org/docs/latest/ml/traditional-ml/sparkml/)

Spark MLlib

### Evaluate and validate your ML models

#### Core Features

MLflow Evaluation provides comprehensive model validation tools, automated metrics calculation, and model comparison capabilities.

Key Benefits:

- Automated Metrics: Built-in evaluation metrics for classification, regression, and more 
- Custom Evaluators: Create custom evaluation functions for domain-specific metrics 
- Model Comparison: Compare multiple models and versions side-by-side 
- Validation Datasets: Track evaluation datasets and ensure reproducible results 

#### Guides

Learn how to [evaluate your ML models](https://mlflow.org/docs/latest/ml/evaluation/) with MLflow

Discover [custom evaluation metrics](https://mlflow.org/docs/latest/ml/evaluation/#custom-metrics--visualizations) and functions

Compare models with [MLflow Model Validation](https://mlflow.org/docs/latest/ml/evaluation/#model-validation)

## Running MLflow for ML Models Anywhere

MLflow can be used in a variety of environments, including your local environment, on-premises clusters, cloud platforms, and managed services. Being an open-source platform, MLflow is vendor-neutral; whether you're building AI agents, LLM applications, or ML models, you have access to MLflow's core capabilities — tracing, evaluation, experiment tracking, deployment, and more.

[

](https://docs.databricks.com/aws/en/mlflow3/genai/)[

](https://aws.amazon.com/sagemaker-ai/experiments/)[

](https://learn.microsoft.com/en-us/azure/machine-learning/concept-mlflow?view=azureml-api-2)[

](https://docs.redhat.com/en/documentation/red_hat_openshift_ai_self-managed/latest/html/working_with_mlflow/about-mlflow_mlflow)[

](https://nebius.com/services/managed-mlflow)[

](https://mlflow.org/docs/latest/ml/tracking/)
