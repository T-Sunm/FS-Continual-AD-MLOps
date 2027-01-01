Source: <https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html>  
Retrieved: 2026-12-24T14:36:49+00:00

# mlflow.data

The `mlflow.data` module helps you record your model training and evaluation datasets to runs with MLflow Tracking, as well as retrieve dataset information from runs. It provides the following important interfaces:

- 

[`Dataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset.Dataset): Represents a dataset used in model training or evaluation, including features, targets, predictions, and metadata such as the dataset’s name, digest (hash) schema, profile, and source. You can log this metadata to a run in MLflow Tracking using the [`mlflow.log_input()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.html#mlflow.log_input) API. `mlflow.data` provides APIs for constructing [`Datasets`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset.Dataset) from a variety of Python data objects, including Pandas DataFrames ([`mlflow.data.from_pandas()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.from_pandas)), NumPy arrays ([`mlflow.data.from_numpy()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.from_numpy)), Spark DataFrames ([`mlflow.data.from_spark()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.from_spark) / [`mlflow.data.load_delta()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.load_delta)), Polars DataFrames ([`mlflow.data.from_polars()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.from_polars)), and more.

- 

[`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource): Represents the source of a dataset. For example, this may be a directory of files stored in S3, a Delta Table, or a web URL. Each [`Dataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset.Dataset) references the source from which it was derived. A [`Dataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset.Dataset)’s features and targets may differ from the source if transformations and filtering were applied. You can get the [`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource) of a dataset logged to a run in MLflow Tracking using the [`mlflow.data.get_source()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.get_source) API.

The following example demonstrates how to use `mlflow.data` to log a training dataset to a run, retrieve information about the dataset from the run, and load the dataset’s source.

~~~
import mlflow.data
import pandas as pd
from mlflow.data.pandas_dataset import PandasDataset

# Construct a Pandas DataFrame using iris flower data from a web URL
dataset_source_url = "http://archive.ics.uci.edu/ml/machine-learning-databases/wine-quality/winequality-red.csv"
df = pd.read_csv(dataset_source_url)
# Construct an MLflow PandasDataset from the Pandas DataFrame, and specify the web URL
# as the source
dataset: PandasDataset = mlflow.data.from_pandas(df, source=dataset_source_url)

with mlflow.start_run():
    # Log the dataset to the MLflow Run. Specify the "training" context to indicate that the
    # dataset is used for model training
    mlflow.log_input(dataset, context="training")

# Retrieve the run, including dataset information
run = mlflow.get_run(mlflow.last_active_run().info.run_id)
dataset_info = run.inputs.dataset_inputs[0].dataset
print(f"Dataset name: {dataset_info.name}")
print(f"Dataset digest: {dataset_info.digest}")
print(f"Dataset profile: {dataset_info.profile}")
print(f"Dataset schema: {dataset_info.schema}")

# Load the dataset's source, which downloads the content from the source URL to the local
# filesystem
dataset_source = mlflow.data.get_source(dataset_info)
dataset_source.load()
~~~

 class mlflow.data.dataset.Dataset(source: [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource), name: str | None = None, digest: str | None = None)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/dataset.html#Dataset)

Bases: `object`

Represents a dataset for use with MLflow Tracking, including the name, digest (hash), schema, and profile of the dataset as well as source information (e.g. the S3 bucket or managed Delta table from which the dataset was derived). Most datasets expose features and targets for training and evaluation as well.

 property digest: str

A unique hash or fingerprint of the dataset, e.g. `"498c7496"`.

 property name: str

The name of the dataset, e.g. `"iris_data"`, `"myschema.mycatalog.mytable@v1"`, etc.

 abstract property profile: Any | None

Optional summary statistics for the dataset, such as the number of rows in a table, the mean / median / std of each table column, etc.

 abstract property schema: Any | None

Optional dataset schema, such as an instance of [`mlflow.types.Schema`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.types.html#mlflow.types.Schema) representing the features and targets of the dataset.

 property source: [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource)

Information about the dataset’s source, represented as an instance of [`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource). For example, this may be the S3 location or the name of the managed Delta Table from which the dataset was derived.

 to_dict() → dict[str, str][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/dataset.html#Dataset.to_dict)

Create config dictionary for the dataset.

Subclasses should override this method to provide additional fields in the config dict, e.g., schema, profile, etc.

Returns a string dictionary containing the following fields: name, digest, source, source type.

 to_json() → str[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/dataset.html#Dataset.to_json)

Obtains a JSON string representation of the [`Dataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset.Dataset).

Returns

A JSON string representation of the [`Dataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset.Dataset).

 class mlflow.data.dataset_source.DatasetSource[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/dataset_source.html#DatasetSource)

Bases: `object`

Represents the source of a dataset used in MLflow Tracking, providing information such as cloud storage location, delta table name / version, etc.

 from_json(cls, source_json: str) → [DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/dataset_source.html#DatasetSource.from_json)

 abstract classmethod from_dict(source_dict: dict[typing.Any, typing.Any]) → [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/dataset_source.html#DatasetSource.from_dict)

Constructs an instance of the DatasetSource from a dictionary representation.

Parameters

source_dict – A dictionary representation of the DatasetSource.

Returns

A DatasetSource instance.

 abstract load() → Any[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/dataset_source.html#DatasetSource.load)

Loads files / objects referred to by the DatasetSource. For example, depending on the type of [`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource), this may download source CSV files from S3 to the local filesystem, load a source Delta Table as a Spark DataFrame, etc.

Returns

The downloaded source, e.g. a local filesystem path, a Spark DataFrame, etc.

 abstract to_dict() → dict[str, typing.Any][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/dataset_source.html#DatasetSource.to_dict)

Obtains a JSON-compatible dictionary representation of the DatasetSource.

Returns

A JSON-compatible dictionary representation of the DatasetSource.

 to_json() → str[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/dataset_source.html#DatasetSource.to_json)

Obtains a JSON string representation of the [`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource).

Returns

A JSON string representation of the [`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource).

 mlflow.data.get_source(dataset: [Dataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.entities.html#mlflow.entities.Dataset) | [DatasetInput](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.entities.html#mlflow.entities.DatasetInput) | [mlflow.data.dataset.Dataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset.Dataset)) → [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data.html#get_source)

Obtains the source of the specified dataset or dataset input.

Parameters

dataset – An instance of [`mlflow.data.dataset.Dataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset.Dataset), [`mlflow.entities.Dataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.entities.html#mlflow.entities.Dataset), or [`mlflow.entities.DatasetInput`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.entities.html#mlflow.entities.DatasetInput).

Returns

An instance of [`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource).

## pandas

 mlflow.data.from_pandas(df: pandas.core.frame.DataFrame, source: str | [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource) = None, targets: str | None = None, name: str | None = None, digest: str | None = None, predictions: str | None = None) → [mlflow.data.pandas_dataset.PandasDataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.pandas_dataset.PandasDataset)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/pandas_dataset.html#from_pandas)

Constructs a [`PandasDataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.pandas_dataset.PandasDataset) instance from a Pandas DataFrame, optional targets, optional predictions, and source.

Parameters

- 

df – A Pandas DataFrame.

- 

source – The source from which the DataFrame was derived, e.g. a filesystem path, an S3 URI, an HTTPS URL, a delta table name with version, or spark table etc. `source` may be specified as a URI, a path-like string, or an instance of [`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource). If unspecified, the source is assumed to be the code location (e.g. notebook cell, script, etc.) where [`from_pandas`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.from_pandas) is being called.

- 

targets – An optional target column name for supervised training. This column must be present in the dataframe (`df`).

- 

name – The name of the dataset. If unspecified, a name is generated.

- 

digest – The dataset digest (hash). If unspecified, a digest is computed automatically.

- 

predictions – An optional predictions column name for model evaluation. This column must be present in the dataframe (`df`).

Example 

~~~
import mlflow
import pandas as pd

x = pd.DataFrame(
    [["tom", 10, 1, 1], ["nick", 15, 0, 1], ["july", 14, 1, 1]],
    columns=["Name", "Age", "Label", "ModelOutput"],
)
dataset = mlflow.data.from_pandas(x, targets="Label", predictions="ModelOutput")
~~~

 class mlflow.data.pandas_dataset.PandasDataset[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/pandas_dataset.html#PandasDataset)

Represents a Pandas DataFrame for use with MLflow Tracking.

 property df: pandas.core.frame.DataFrame

The underlying pandas DataFrame.

 property predictions: str | None

The name of the predictions column. May be `None` if no predictions column is available.

 property profile: Any | None

A profile of the dataset. May be `None` if a profile cannot be computed.

 property schema: [mlflow.types.schema.Schema](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.types.html#mlflow.types.Schema) | None

An instance of [`mlflow.types.Schema`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.types.html#mlflow.types.Schema) representing the tabular dataset. May be `None` if the schema cannot be inferred from the dataset.

 property source: [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource)

The source of the dataset.

 property targets: str | None

The name of the target column. May be `None` if no target column is available.

 to_dict() → dict[str, str][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/pandas_dataset.html#PandasDataset.to_dict)

Create config dictionary for the dataset.

Returns a string dictionary containing the following fields: name, digest, source, source type, schema, and profile.

## NumPy

 mlflow.data.from_numpy(features: numpy.ndarray | dict[str, numpy.ndarray], source: str | [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource) = None, targets: numpy.ndarray | dict[str, numpy.ndarray] = None, name: str | None = None, digest: str | None = None) → [mlflow.data.numpy_dataset.NumpyDataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.numpy_dataset.NumpyDataset)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/numpy_dataset.html#from_numpy)

Constructs a [`NumpyDataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.numpy_dataset.NumpyDataset) object from NumPy features, optional targets, and source. If the source is path like, then this will construct a DatasetSource object from the source path. Otherwise, the source is assumed to be a DatasetSource object.

Parameters

- 

features – NumPy features, represented as an np.ndarray or dictionary of named np.ndarrays.

- 

source – The source from which the numpy data was derived, e.g. a filesystem path, an S3 URI, an HTTPS URL, a delta table name with version, or spark table etc. `source` may be specified as a URI, a path-like string, or an instance of [`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource). If unspecified, the source is assumed to be the code location (e.g. notebook cell, script, etc.) where [`from_numpy`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.from_numpy) is being called.

- 

targets – Optional NumPy targets, represented as an np.ndarray or dictionary of named np.ndarrays.

- 

name – The name of the dataset. If unspecified, a name is generated.

- 

digest – The dataset digest (hash). If unspecified, a digest is computed automatically.

Basic Example 

~~~
import mlflow
import numpy as np

x = np.random.uniform(size=[2, 5, 4])
y = np.random.randint(2, size=[2])
dataset = mlflow.data.from_numpy(x, targets=y)
~~~

Dict Example 

~~~
import mlflow
import numpy as np

x = {
    "feature_1": np.random.uniform(size=[2, 5, 4]),
    "feature_2": np.random.uniform(size=[2, 5, 4]),
}
y = np.random.randint(2, size=[2])
dataset = mlflow.data.from_numpy(x, targets=y)
~~~

 class mlflow.data.numpy_dataset.NumpyDataset[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/numpy_dataset.html#NumpyDataset)

Represents a NumPy dataset for use with MLflow Tracking.

 property features: numpy.ndarray | dict[str, numpy.ndarray]

The features of the dataset.

 property profile: Any | None

A profile of the dataset. May be `None` if a profile cannot be computed.

 property schema: mlflow.data.schema.TensorDatasetSchema | None

MLflow TensorSpec schema representing the dataset features and targets (optional).

 property source: [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource)

The source of the dataset.

 property targets: numpy.ndarray | dict[str, numpy.ndarray] | None

The targets of the dataset. May be `None` if no targets are available.

 to_dict() → dict[str, str][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/numpy_dataset.html#NumpyDataset.to_dict)

Create config dictionary for the dataset.

Returns a string dictionary containing the following fields: name, digest, source, source type, schema, and profile.

## Spark

 mlflow.data.load_delta(path: str | None = None, table_name: str | None = None, version: str | None = None, targets: str | None = None, name: str | None = None, digest: str | None = None) → [mlflow.data.spark_dataset.SparkDataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset.SparkDataset)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/spark_dataset.html#load_delta)

Loads a [`SparkDataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset.SparkDataset) from a Delta table for use with MLflow Tracking.

Parameters

- 

path – The path to the Delta table. Either `path` or `table_name` must be specified.

- 

table_name – The name of the Delta table. Either `path` or `table_name` must be specified.

- 

version – The Delta table version. If not specified, the version will be inferred.

- 

targets – Optional. The name of the Delta table column containing targets (labels) for supervised learning.

- 

name – The name of the dataset. E.g. “wiki_train”. If unspecified, a name is automatically generated.

- 

digest – The digest (hash, fingerprint) of the dataset. If unspecified, a digest is automatically computed.

Returns

An instance of [`SparkDataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset.SparkDataset).

 mlflow.data.from_spark(df: pyspark.sql.DataFrame, path: str | None = None, table_name: str | None = None, version: str | None = None, sql: str | None = None, targets: str | None = None, name: str | None = None, digest: str | None = None, predictions: str | None = None) → [mlflow.data.spark_dataset.SparkDataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset.SparkDataset)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/spark_dataset.html#from_spark)

Given a Spark DataFrame, constructs a [`SparkDataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset.SparkDataset) object for use with MLflow Tracking.

Parameters

- 

df – The Spark DataFrame from which to construct a SparkDataset.

- 

path – The path of the Spark or Delta source that the DataFrame originally came from. Note that the path does not have to match the DataFrame exactly, since the DataFrame may have been modified by Spark operations. This is used to reload the dataset upon request via [`SparkDataset.source.load()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset_source.SparkDatasetSource.load). If none of `path`, `table_name`, or `sql` are specified, a CodeDatasetSource is used, which will source information from the run context.

- 

table_name – The name of the Spark or Delta table that the DataFrame originally came from. Note that the table does not have to match the DataFrame exactly, since the DataFrame may have been modified by Spark operations. This is used to reload the dataset upon request via [`SparkDataset.source.load()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset_source.SparkDatasetSource.load). If none of `path`, `table_name`, or `sql` are specified, a CodeDatasetSource is used, which will source information from the run context.

- 

version – If the DataFrame originally came from a Delta table, specifies the version of the Delta table. This is used to reload the dataset upon request via [`SparkDataset.source.load()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset_source.SparkDatasetSource.load). `version` cannot be specified if `sql` is specified.

- 

sql – The Spark SQL statement that was originally used to construct the DataFrame. Note that the Spark SQL statement does not have to match the DataFrame exactly, since the DataFrame may have been modified by Spark operations. This is used to reload the dataset upon request via [`SparkDataset.source.load()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset_source.SparkDatasetSource.load). If none of `path`, `table_name`, or `sql` are specified, a CodeDatasetSource is used, which will source information from the run context.

- 

targets – Optional. The name of the Data Frame column containing targets (labels) for supervised learning.

- 

name – The name of the dataset. E.g. “wiki_train”. If unspecified, a name is automatically generated.

- 

digest – The digest (hash, fingerprint) of the dataset. If unspecified, a digest is automatically computed.

- 

predictions – Optional. The name of the column containing model predictions, if the dataset contains model predictions. If specified, this column must be present in the dataframe (`df`).

Returns

An instance of [`SparkDataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset.SparkDataset).

 class mlflow.data.spark_dataset.SparkDataset[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/spark_dataset.html#SparkDataset)

Represents a Spark dataset (e.g. data derived from a Spark Table / file directory or Delta Table) for use with MLflow Tracking.

 property df

The Spark DataFrame instance.

Returns

The Spark DataFrame instance.

 property predictions: str | None

The name of the predictions column. May be `None` if no predictions column was specified when the dataset was created.

 property profile: Any | None

A profile of the dataset. May be None if no profile is available.

 property schema: [mlflow.types.schema.Schema](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.types.html#mlflow.types.Schema) | None

The MLflow ColSpec schema of the Spark dataset.

 property source: [mlflow.data.spark_dataset_source.SparkDatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset_source.SparkDatasetSource) | [mlflow.data.delta_dataset_source.DeltaDatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.delta_dataset_source.DeltaDatasetSource)

Spark dataset source information.

Returns

An instance of [`SparkDatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset_source.SparkDatasetSource) or [`DeltaDatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.delta_dataset_source.DeltaDatasetSource).

 property targets: str | None

The name of the Spark DataFrame column containing targets (labels) for supervised learning.

Returns

The string name of the Spark DataFrame column containing targets.

 to_dict() → dict[str, str][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/spark_dataset.html#SparkDataset.to_dict)

Create config dictionary for the dataset.

Returns a string dictionary containing the following fields: name, digest, source, source type, schema, and profile.

## Hugging Face

 mlflow.data.huggingface_dataset.from_huggingface(ds, path: str | None = None, targets: str | None = None, data_dir: str | None = None, data_files: Optional[Union[str, Sequence[str], Mapping[str, Union[str, Sequence[str]]]]] = None, revision=None, name: str | None = None, digest: str | None = None, trust_remote_code: bool | None = None, source: str | [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource) | None = None) → [mlflow.data.huggingface_dataset.HuggingFaceDataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.huggingface_dataset.HuggingFaceDataset)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/huggingface_dataset.html#from_huggingface)

Create a mlflow.data.huggingface_dataset.HuggingFaceDataset from a Hugging Face dataset.

Parameters

- 

ds – A Hugging Face dataset. Must be an instance of datasets.Dataset. Other types, such as datasets.DatasetDict, are not supported.

- 

path – The path of the Hugging Face dataset used to construct the source. This is the same argument as path in datasets.load_dataset() function. To be able to reload the dataset via MLflow, path must match the path of the dataset on the hub, e.g., “databricks/databricks-dolly-15k”. If no path is specified, a CodeDatasetSource is, used which will source information from the run context.

- 

targets – The name of the Hugging Face dataset.Dataset column containing targets (labels) for supervised learning.

- 

data_dir – The data_dir of the Hugging Face dataset configuration. This is used by the datasets.load_dataset() function to reload the dataset upon request via [`HuggingFaceDataset.source.load()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource.load).

- 

data_files – Paths to source data file(s) for the Hugging Face dataset configuration. This is used by the datasets.load_dataset() function to reload the dataset upon request via [`HuggingFaceDataset.source.load()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource.load).

- 

revision – Version of the dataset script to load. This is used by the datasets.load_dataset() function to reload the dataset upon request via [`HuggingFaceDataset.source.load()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource.load).

- 

name – The name of the dataset. E.g. “wiki_train”. If unspecified, a name is automatically generated.

- 

digest – The digest (hash, fingerprint) of the dataset. If unspecified, a digest is automatically computed.

- 

trust_remote_code – Whether to trust remote code from the dataset repo.

- 

source – The source of the dataset, e.g. a S3 URI, an HTTPS URL etc.

 class mlflow.data.huggingface_dataset.HuggingFaceDataset[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/huggingface_dataset.html#HuggingFaceDataset)

Represents a HuggingFace dataset for use with MLflow Tracking.

 property ds: datasets.Dataset

The Hugging Face `datasets.Dataset` instance.

Returns

The Hugging Face `datasets.Dataset` instance.

 property profile: Any | None

Summary statistics for the Hugging Face dataset, including the number of rows, size, and size in bytes.

 property schema: [mlflow.types.schema.Schema](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.types.html#mlflow.types.Schema) | None

The MLflow ColSpec schema of the Hugging Face dataset.

 property source: [mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource)

Hugging Face dataset source information.

Returns

A [`mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource)

 property targets: str | None

The name of the Hugging Face dataset column containing targets (labels) for supervised learning.

Returns

The string name of the Hugging Face dataset column containing targets.

 to_dict() → dict[str, str][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/huggingface_dataset.html#HuggingFaceDataset.to_dict)

Create config dictionary for the dataset.

Returns a string dictionary containing the following fields: name, digest, source, source type, schema, and profile.

 to_evaluation_dataset(path=None, feature_names=None) → [mlflow.data.evaluation_dataset.EvaluationDataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.evaluation_dataset.EvaluationDataset)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/huggingface_dataset.html#HuggingFaceDataset.to_evaluation_dataset)

Converts the dataset to an EvaluationDataset for model evaluation. Required for use with mlflow.evaluate().

## TensorFlow

 mlflow.data.tensorflow_dataset.from_tensorflow(features, source: str | [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource) | None = None, targets=None, name: str | None = None, digest: str | None = None) → [mlflow.data.tensorflow_dataset.TensorFlowDataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.tensorflow_dataset.TensorFlowDataset)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/tensorflow_dataset.html#from_tensorflow)

Constructs a TensorFlowDataset object from TensorFlow data, optional targets, and source.

If the source is path like, then this will construct a DatasetSource object from the source path. Otherwise, the source is assumed to be a DatasetSource object.

Parameters

- 

features – A TensorFlow dataset or tensor of features.

- 

source – The source from which the data was derived, e.g. a filesystem path, an S3 URI, an HTTPS URL, a delta table name with version, or spark table etc. If source is not a path like string, pass in a DatasetSource object directly. If no source is specified, a CodeDatasetSource is used, which will source information from the run context.

- 

targets – A TensorFlow dataset or tensor of targets. Optional.

- 

name – The name of the dataset. If unspecified, a name is generated.

- 

digest – A dataset digest (hash). If unspecified, a digest is computed automatically.

 class mlflow.data.tensorflow_dataset.TensorFlowDataset[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/tensorflow_dataset.html#TensorFlowDataset)

Represents a TensorFlow dataset for use with MLflow Tracking.

 property data

The underlying TensorFlow data.

 property profile: Any | None

A profile of the dataset. May be None if no profile is available.

 property schema: mlflow.data.schema.TensorDatasetSchema | None

An MLflow TensorSpec schema representing the tensor dataset

 property source: [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource)

The source of the dataset.

 property targets

The targets of the dataset.

 to_dict() → dict[str, str][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/tensorflow_dataset.html#TensorFlowDataset.to_dict)

Create config dictionary for the dataset.

Returns a string dictionary containing the following fields: name, digest, source, source type, schema, and profile.

 to_evaluation_dataset(path=None, feature_names=None) → [mlflow.data.evaluation_dataset.EvaluationDataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.evaluation_dataset.EvaluationDataset)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/tensorflow_dataset.html#TensorFlowDataset.to_evaluation_dataset)

Converts the dataset to an EvaluationDataset for model evaluation. Only supported if the dataset is a Tensor. Required for use with mlflow.evaluate().

 class mlflow.data.evaluation_dataset.EvaluationDataset[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/evaluation_dataset.html#EvaluationDataset)

An input dataset for model evaluation. This is intended for use with the [`mlflow.models.evaluate()`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.models.html#mlflow.models.evaluate) API.

 NUM_SAMPLE_ROWS_FOR_HASH = 5

 SPARK_DATAFRAME_LIMIT = 10000

 property digest

Return the digest of the dataset.

 property feature_names

 property features_data

return features data as a numpy array or a pandas DataFrame.

 property has_predictions

Returns True if the dataset has targets, False otherwise.

 property has_targets

Returns True if the dataset has targets, False otherwise.

 property hash

Dataset hash, includes hash on first 20 rows and last 20 rows.

 property labels_data

return labels data as a numpy array

 property name

Dataset name, which is specified dataset name or the dataset hash if user don’t specify name.

 property path

Dataset path

 property predictions_data

return labels data as a numpy array

 property predictions_name

return predictions name

 property targets_name

return targets name

## polars

 mlflow.data.from_polars(df: polars.dataframe.frame.DataFrame, source: str | [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource) | None = None, targets: str | None = None, name: str | None = None, digest: str | None = None, predictions: str | None = None) → [mlflow.data.polars_dataset.PolarsDataset](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.polars_dataset.PolarsDataset)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/polars_dataset.html#from_polars)

Construct a [`PolarsDataset`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.polars_dataset.PolarsDataset) instance.

Parameters

- 

df – A polars DataFrame.

- 

source – Source from which the DataFrame was derived, e.g. a filesystem path, an S3 URI, an HTTPS URL, a delta table name with version, or spark table etc. `source` may be specified as a URI, a path-like string, or an instance of [`DatasetSource`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource). If unspecified, the source is assumed to be the code location (e.g. notebook cell, script, etc.) where [`from_polars`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.from_polars) is being called.

- 

targets – An optional target column name for supervised training. This column must be present in `df`.

- 

name – Name of the dataset. If unspecified, a name is generated.

- 

digest – Dataset digest (hash). If unspecified, a digest is computed automatically.

- 

predictions – An optional predictions column name for model evaluation. This column must be present in `df`.

Example 

~~~
import mlflow
import polars as pl

x = pl.DataFrame(
    [["tom", 10, 1, 1], ["nick", 15, 0, 1], ["julie", 14, 1, 1]],
    schema=["Name", "Age", "Label", "ModelOutput"],
)
dataset = mlflow.data.from_polars(x, targets="Label", predictions="ModelOutput")
~~~

 class mlflow.data.polars_dataset.PolarsDataset[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/polars_dataset.html#PolarsDataset)

A polars DataFrame for use with MLflow Tracking.

 class PolarsDatasetConfig[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/polars_dataset.html#PolarsDataset.PolarsDatasetConfig)

 digest: str

 name: str

 profile: str

 schema: str

 source: str

 source_type: str

 class PolarsDatasetProfile[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/polars_dataset.html#PolarsDataset.PolarsDatasetProfile)

 num_elements: int

 num_rows: int

 property df: polars.dataframe.frame.DataFrame

Underlying DataFrame.

 property predictions: str | None

Name of the predictions column.

May be `None` if no predictions column is available.

 property profile: [mlflow.data.polars_dataset.PolarsDataset.PolarsDatasetProfile](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.polars_dataset.PolarsDataset.PolarsDatasetProfile)

Profile of the dataset.

 property schema: [mlflow.types.schema.Schema](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.types.html#mlflow.types.Schema) | None

Instance of [`mlflow.types.Schema`](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.types.html#mlflow.types.Schema) representing the tabular dataset.

May be `None` if the schema cannot be inferred from the dataset.

 property source: [mlflow.data.dataset_source.DatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.dataset_source.DatasetSource)

Source of the dataset.

 property targets: str | None

Name of the target column.

May be `None` if no target column is available.

 to_dict() → [mlflow.data.polars_dataset.PolarsDataset.PolarsDatasetConfig](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.polars_dataset.PolarsDataset.PolarsDatasetConfig)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/polars_dataset.html#PolarsDataset.to_dict)

Create config dictionary for the dataset.

Return a string dictionary containing the following fields: name, digest, source, source type, schema, and profile.

## Dataset Sources

 class mlflow.data.filesystem_dataset_source.FileSystemDatasetSource[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/filesystem_dataset_source.html#FileSystemDatasetSource)

Represents the source of a dataset stored on a filesystem, e.g. a local UNIX filesystem, blob storage services like S3, etc.

 abstract classmethod from_dict(source_dict: dict[typing.Any, typing.Any]) → [mlflow.data.filesystem_dataset_source.FileSystemDatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.filesystem_dataset_source.FileSystemDatasetSource)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/filesystem_dataset_source.html#FileSystemDatasetSource.from_dict)

Parameters

source_dict – A dictionary representation of the FileSystemDatasetSource.

 abstract load(dst_path=None) → str[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/filesystem_dataset_source.html#FileSystemDatasetSource.load)

Downloads the dataset source to the local filesystem.

Parameters

dst_path – Path of the local filesystem destination directory to which to download the dataset source. If the directory does not exist, it is created. If unspecified, the dataset source is downloaded to a new uniquely-named directory on the local filesystem, unless the dataset source already exists on the local filesystem, in which case its local path is returned directly.

Returns

The path to the downloaded dataset source on the local filesystem.

 abstract to_dict() → dict[typing.Any, typing.Any][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/filesystem_dataset_source.html#FileSystemDatasetSource.to_dict)

Returns

A JSON-compatible dictionary representation of the FileSystemDatasetSource.

 abstract property uri

The URI referring to the dataset source filesystem location.

Returns

The URI referring to the dataset source filesystem location, e.g “s3://mybucket/path/to/mydataset”, “/tmp/path/to/my/dataset” etc.

 class mlflow.data.http_dataset_source.HTTPDatasetSource[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/http_dataset_source.html#HTTPDatasetSource)

Represents the source of a dataset stored at a web location and referred to by an HTTP or HTTPS URL.

 classmethod from_dict(source_dict: dict[typing.Any, typing.Any]) → [mlflow.data.http_dataset_source.HTTPDatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.http_dataset_source.HTTPDatasetSource)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/http_dataset_source.html#HTTPDatasetSource.from_dict)

Parameters

source_dict – A dictionary representation of the HTTPDatasetSource.

 load(dst_path=None) → str[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/http_dataset_source.html#HTTPDatasetSource.load)

Downloads the dataset source to the local filesystem.

Parameters

dst_path – Path of the local filesystem destination directory to which to download the dataset source. If the directory does not exist, it is created. If unspecified, the dataset source is downloaded to a new uniquely-named directory on the local filesystem.

Returns

The path to the downloaded dataset source on the local filesystem.

 to_dict() → dict[typing.Any, typing.Any][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/http_dataset_source.html#HTTPDatasetSource.to_dict)

Returns

A JSON-compatible dictionary representation of the HTTPDatasetSource.

 property url

The HTTP/S URL referring to the dataset source location.

Returns

The HTTP/S URL referring to the dataset source location.

 class mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/huggingface_dataset_source.html#HuggingFaceDatasetSource)

Represents the source of a Hugging Face dataset used in MLflow Tracking.

 classmethod from_dict(source_dict: dict[typing.Any, typing.Any]) → [mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.huggingface_dataset_source.HuggingFaceDatasetSource)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/huggingface_dataset_source.html#HuggingFaceDatasetSource.from_dict)

 load(**kwargs)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/huggingface_dataset_source.html#HuggingFaceDatasetSource.load)

Load the Hugging Face dataset based on HuggingFaceDatasetSource.

Parameters

kwargs – Additional keyword arguments used for loading the dataset with the Hugging Face datasets.load_dataset() method.

Returns

An instance of datasets.Dataset.

 to_dict() → dict[typing.Any, typing.Any][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/huggingface_dataset_source.html#HuggingFaceDatasetSource.to_dict)

Obtains a JSON-compatible dictionary representation of the DatasetSource.

Returns

A JSON-compatible dictionary representation of the DatasetSource.

 class mlflow.data.delta_dataset_source.DeltaDatasetSource[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/delta_dataset_source.html#DeltaDatasetSource)

Represents the source of a dataset stored at in a delta table.

 property delta_table_id: str | None

 property delta_table_name: str | None

 property delta_table_version: int | None

 classmethod from_dict(source_dict: dict[typing.Any, typing.Any]) → [mlflow.data.delta_dataset_source.DeltaDatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.delta_dataset_source.DeltaDatasetSource)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/delta_dataset_source.html#DeltaDatasetSource.from_dict)

 load(**kwargs)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/delta_dataset_source.html#DeltaDatasetSource.load)

Loads the dataset source as a Delta Dataset Source.

Returns

An instance of `pyspark.sql.DataFrame`.

 property path: str | None

 to_dict() → dict[typing.Any, typing.Any][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/delta_dataset_source.html#DeltaDatasetSource.to_dict)

Obtains a JSON-compatible dictionary representation of the DatasetSource.

Returns

A JSON-compatible dictionary representation of the DatasetSource.

 class mlflow.data.spark_dataset_source.SparkDatasetSource[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/spark_dataset_source.html#SparkDatasetSource)

Represents the source of a dataset stored in a spark table.

 classmethod from_dict(source_dict: dict[typing.Any, typing.Any]) → [mlflow.data.spark_dataset_source.SparkDatasetSource](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.data.html#mlflow.data.spark_dataset_source.SparkDatasetSource)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/spark_dataset_source.html#SparkDatasetSource.from_dict)

 load(**kwargs)[[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/spark_dataset_source.html#SparkDatasetSource.load)

Loads the dataset source as a Spark Dataset Source.

Returns

An instance of `pyspark.sql.DataFrame`.

 to_dict() → dict[typing.Any, typing.Any][[source]](https://mlflow.org/docs/latest/api_reference/_modules/mlflow/data/spark_dataset_source.html#SparkDatasetSource.to_dict)

Obtains a JSON-compatible dictionary representation of the DatasetSource.

Returns

A JSON-compatible dictionary representation of the DatasetSource.
