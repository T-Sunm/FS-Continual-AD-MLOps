Phân cảnh 1: Scenario 1
0:000 giâyHello everyone and welcome to the last video of the experiment tracking module. This video is about ML flow in practice.
0:077 giâyLet's consider different scenarios for running MLflow. In the first scenario, there is a single data scientist that is participating in an ML competition. On
0:1616 giâythe second scenario, there is an entire crossf functional team working on an ML model, but only one data scientist is
0:2424 giâybuilding this model. And in the third scenario, there are multiple data scientists or multiple members of a team that are collaborating to build multiple
0:3333 giâyML models. These three scenarios have different requirements. For example, for the data scientist participating in the
0:4141 giâyML competition, having a remote tracking server will be overkilling. She doesn't
0:4747 giâyneed to keep track of the runs remotely and saving this information locally will be enough. Sharing this information with
0:5656 giâyother is not a requirement and also using the model registry is useless in this case because the data scientist is
1:041 phút, 4 giâynot interested in deploying this model to production. On the second scenario, the cross functional team has the requirement of sharing the experiment
1:131 phút, 13 giâyinformation but there is not necessarily an requirement of running a tracking server remotely. So writing the tracking
1:211 phút, 21 giâyserver locally on the data scientist computer could be enough. Also using the model registry will be a good idea to
1:291 phút, 29 giâymanage the life cycle of the models but it's not clear if we need to run it remotely or on the local host. Finally
1:361 phút, 36 giâyon the third scenario sharing the information is very important. So the data scientists are collaborating to build the models. So maybe one data
1:441 phút, 44 giâyscientist will launch an experiment, add some runs and then another data scientist can continue exploring hyperparameters and different models to add even more runs to these experiments.
1:551 phút, 55 giâyThey need to run a remote tracking server. Also when it comes to the model registry, it is very important to manage
2:032 phút, 3 giâythe life cycle of the models because maybe there are different people that are in charge of building the model and deploy the model. So as you can see
2:122 phút, 12 giâydepending on the context you may want to configure MLflow using a different setup. To do that you need to think
2:192 phút, 19 giâyabout three main aspects. The first one is what is the backend store of MLflow.
2:252 phút, 25 giâySo the backend store is basically where MLflow will save all the metadata about your experiment. That means the entities
2:332 phút, 33 giâylike metrics, parameters, tax and this can be saved into your local file system. By default, if you don't
2:412 phút, 41 giâyconfigure a backend store, MLflow will assume that you want to save all this information locally and it basically will create a folder in your local file
2:492 phút, 49 giâysystem and store all the information about your runs on this folder.
2:532 phút, 53 giâyAlternatively, you can use a SQL alchemy compatible DB for this. For example, I showed you before how to configure a SQL
3:013 phút, 1 giâylight DB as the backend store and this enables you to use the model registry.
3:073 phút, 7 giâyThen you need to decide what artifact store you want to use. And for this you can also use your local file system
3:143 phút, 14 giâywhich is what MLflow will assume if you don't configure an artifact store. So all the models and artifacts will be
3:213 phút, 21 giâystored locally in a folder in your computer. The second option will be to have a remote artifact store. For
3:283 phút, 28 giâyexample, you can use an S3 bucket for this. And finally, you need to think if you actually require to run a tracking
3:373 phút, 37 giâyserver or not. So the first option is not running a tracking server. And this will be enough for example for the data scientist that is competing in a ML
3:453 phút, 45 giâycompetition. On the other hand, if you decide to run a tracking server, this can be run locally or on a remote host.
3:533 phút, 53 giâyLet's go to Visual Studio and I'm going to show you some examples about how to configure MLflow to satisfy different
4:014 phút, 1 giâyrequirements. Okay, we are back to Visual Studio. Let's go to the explorer and here I'm going to open the folder 02
4:104 phút, 10 giâyexperiment tracking and inside here running Emma flow examples. Let's go with the first notebook.
4:184 phút, 18 giâyIn this notebook, we will explore the first scenario that we mentioned before.
4:224 phút, 22 giâySo there is a data scientist that is participating in an ML competition and for this scenario the setup for MLflow
4:304 phút, 30 giâyis quite simple. We are not going to launch a tracking server and for the back end stored and the artifact store we plan to use the local file system.
4:394 phút, 39 giâyThat means that all this information will be saved locally in a folder. And then if you want to check the experiments for this MLflow instance you
4:484 phút, 48 giâycan just explore them locally by launching the MLflow UI. I will show you how to do that. Let's execute this. So here I'm importing MLflow and as you can
4:574 phút, 57 giâysee I didn't specify a tracking Yuri. So by default MLflow will assume that you in this case you want to use your local
5:045 phút, 4 giâyfile system to store artifacts and the metadata about experiments and we can check that here. I'm basically asking
5:115 phút, 11 giâyMLflow what is the the tracking UDI for this instance and MLflow will tell me okay this is a file in your local
5:185 phút, 18 giâysystem. actually it's a folder called ML runs. So these are some assumptions that MLflow will do. If you don't specify
5:265 phút, 26 giâybackend stored and and artifact stores the folder wasn't created actually here if you check uh inside running MLflow
5:345 phút, 34 giâyexamples we don't find this folder ML runs but as soon as we start interacting with the MLflow instance it will create it. For example, I can list experiments.
5:455 phút, 45 giâyAnd now, yes, you can see this folder ML runs was created. Yes, MLflow is telling us that there's only one experiment which is the default experiment.
5:555 phút, 55 giâyRemember that every time you start using MLflow, there will be a default experiment. And if you run some MLflow
6:036 phút, 3 giâycode without specifying the experiment name, those runs will be associated with this default experiment. And here inside
6:136 phút, 13 giâyML runs you can find a folder with this name zero. And this is basically how MLFlow stores the information about the
6:216 phút, 21 giâyexperiment. There is this meta.l file which contains the name of the experiment the ID and the artifact location.
6:296 phút, 29 giâyLet's continue now. And for that I created this code that trains a logistic regression model on the iris data set.
6:386 phút, 38 giâyAnd for this I'm setting the experiment to this experiment name my experiment one. This experiment doesn't exist. So
6:456 phút, 45 giâywe checked before there's only one experiment which is the default one. In that case MLflow would create the new experiment. Right? And then remember
6:536 phút, 53 giâythis code is basically a toy example which is logging some parameters to MLflow is training and making
7:007 phútpredictions with logistical regression on the same data because this is just a toy example and then it's logging only one metric which is accuracy. Finally we
7:107 phút, 10 giâywill log the model here to this artifact path and we're going to ask Emlow where these artifacts are being stored. I'm
7:187 phút, 18 giâygoing to execute this and after two seconds or almost two seconds we can see that yes effectively the experiment was created by MLflow because it doesn't
7:267 phút, 26 giâyexist and when I asked where are the artifacts being stored it's also pointing to my local file system we can check that actually now if we go to ML
7:367 phút, 36 giâyruns we can see that there are two folders the first one remember is for the experiment with ID zero which is the default one and the second folder is for
7:437 phút, 43 giâythe experiment with ID one which is the experiment that I just created we can check that by by expecting this meta.l ML file and yes the name of experiment
7:527 phút, 52 giâyis my experiment one. Inside here you can find another folder. This is the folder that ML float created because I
7:597 phút, 59 giâyexecuted one run on this experiment. If I execute this code multiple times then there will be more folders inside here.
8:078 phút, 7 giâyOne for each of these runs and for each run you can find this artifacts here.
8:148 phút, 14 giâySave again. This is a save it to to your local file system. You have the metrics that is only one metric accuracy. This
8:228 phút, 22 giâyis just a file right with the value of the accuracy. Then parameters there are two parameters that are locked and some tax that automatically MLflow will save
8:318 phút, 31 giâyfor you. So all information artifacts and metadata about your experiment are being stored to your local folder and
8:408 phút, 40 giâyyou can see a correspondence between each line here. Right? For example, when you set the experiment to this, MLflow will create experiment and that means
8:488 phút, 48 giâythat there will be a new folder inside ML runs. When you log a parameter and start the run, MLflow will create a new
8:568 phút, 56 giâyfolder for this run and will create a folder params and store the values of the parameters that you were logging.
9:049 phút, 4 giâyAnd when you log a metric, same thing happens. There is a new folder for metrics and then file for the the metric accuracy. And when you log the model to
9:139 phút, 13 giâythis path then mlflow will create this folder artifacts and and then then inside another folder called models and
9:209 phút, 20 giâyinside mlflow will save your model. So let's continue now if I list the experiments I can see that now there are
9:289 phút, 28 giâytwo experiments and uh finally let's try to access the mlflow model registry.
9:369 phút, 36 giâyThis won't be possible. Actually here I'm catching an exception which you will get if you try to execute this line
9:439 phút, 43 giâybecause as I told you before it's not possible to use the model registry in the case that you are using your local file system for the artifacts and the
9:519 phút, 51 giâybackend store. Actually the problem is the backend store but that can be solved easily if you use a different backend store like a SQL light. And before
10:0110 phút, 1 giâymoving into the next scenario, I wanted to show you how to explore these runs in the UI. Right? Remember that we are not
10:0810 phút, 8 giâygoing to run a tracking server, but still we can access this information. And for that, let me go to the terminal.
10:1510 phút, 15 giâySo I'm going to go to repository MLOps and 02. Okay. So now I'm here in
10:2310 phút, 23 giâyrepository mlops camp and on this folder 02 experiment track. I'm going to activate the cond environment.
10:3210 phút, 32 giâyAnd now I'm going to run the mlflow UI.
10:3610 phút, 36 giâySo the mlflow UI is now running on this address. Let's go to Chrome.
10:4410 phút, 44 giâySometimes you would see that when you try to open the the MLflow UI takes some time. This is expected sometimes if if
10:5110 phút, 51 giâythere are previous runs of MLflow. So here we can see that the MLFlow UI has opened but there is no experiment one
11:0011 phútright only the default experiment. This is a common error. Let's go back to the terminal. The problem is that we are
11:0811 phút, 8 giâylaunching the MLflow UI in a wrong folder. You can see here I'm running it from this folder 02 experiment tracking.
11:1511 phút, 15 giâySo let's stop this. And what happened is that MLflow assumes that you want to run your experiment locally and it has
11:2411 phút, 24 giâycreated a new folder ML runs inside this folder 02 experiment tracking. But actually I wanted MLflow to check the
11:3211 phút, 32 giâythe artifacts inside this folder right running MLflow example which is where I executed the notebook scenario onePN.
11:4111 phút, 41 giâySo I wanted MLflow to check this runs.
11:4411 phút, 44 giâySo for that you can just easily solve it by moving into this folder. And now we'll run MLflow UI one more time. Let's
11:5411 phút, 54 giâygo and check the MLflow UI. This is another problem that you will face if you try to access this server. Yes, you
12:0112 phút, 1 giâywill get an access denied. You can try again. It won't work. But then you just need to go to settings of your web
12:0812 phút, 8 giâybrowser privacy and security and clear the cookies. So clear all the data from the last hour. Now let's reload this.
12:1712 phút, 17 giâyNow we can see the Emma flow UI. And here you can find the experiment one that we created before. So everything
12:2612 phút, 26 giâylooks fine here. Here are the two hyperparameters. The metric that I log was accuracy and even the model was possible to visualize from from here.
12:3612 phút, 36 giâyOkay. So let's go back to Visual Studio now and I'm going to delete this folder ML runs. Remember that this was created
12:4412 phút, 44 giâywhen I launch MLflow on the wrong folder. So I'm going to just delete this one. And just to avoid problems with the
12:5212 phút, 52 giâynext scenario, I'm going to also delete this folder ML runs. I don't plan to keep this information anyways. Okay. So
Phân cảnh 2: Scenario 2
13:0013 phútnow we can go with the scenario number two. In this scenario, remember that we are assuming that there is a cross functional team and there is only one
13:0913 phút, 9 giâydata scientist that is working on a ML model. So what I mean with cross functional team is that the team has different roles. So the data scientist
13:1713 phút, 17 giâymaybe has to interact with backend developers or front-end developers or maybe with the product manager and at some point showing them you know what is
13:2613 phút, 26 giâythe progress of their work, how the model is being built. So in this case we probably want to launch tracking server but launching it locally could be fine.
13:3813 phút, 38 giâyFor the backing store I will say you should use a SQL light DB or any other DB that you want to configure because
13:4613 phút, 46 giâythis will enable using the the model registry and for the artifact store using local file system will be okay.
13:5413 phút, 54 giâyBut if you can say if you want to save it this on the cloud that will be also good because other people can access these models and the experiment can be
14:0214 phút, 2 giâyexplored locally by accessing the local tracking server. The benefit also of running the tracking server locally is
14:1014 phút, 10 giâythat if you have a a long experiment, let's say that you are exploring different hyperparameters for a model and this run this experiment will take a
14:1814 phút, 18 giâyfew hours. Then if you have a local tracking server, then you can see how these models are being trained and what
14:2614 phút, 26 giâyis the score. You can see this in real time, right? So the runs will be added on real time to the experiment and then
14:3414 phút, 34 giâyyou can see the results before the whole run finishes. For this scenario, you will need to run the MLFlow server
14:4214 phút, 42 giâylocally and you just need to do this MLflow. So copy this this command and let's execute it in the terminal. Going
14:5214 phút, 52 giâyto stop this again. I'm on this folder running MLflow examples and I'm going to run the
14:5914 phút, 59 giâyserver. This is not the UI. This is an actual server. And for the backend store, remember I'm using a SQL light DB. In this case, MLFlow is complaining
15:0815 phút, 8 giâybecause I didn't specify a default artifact route. Let's do that. And instead of uh ML runs, I'm going to set
15:1815 phút, 18 giâya different name. So maybe artifacts local would be fine.
15:2515 phút, 25 giâyAnd yes, the first thing that MLflow will do if you run launch the server this way is to initialize this SQL light
15:3215 phút, 32 giâyDB and you can see here that it's doing that. Okay, it's creating initial MLflow database tables, updating database table
15:3915 phút, 39 giâyand so on and then the server was launched on this address.
15:4415 phút, 44 giâyOkay, so remember that this is the address in which MLflow is running the tracking. So in this case I'm setting
15:5215 phút, 52 giâythe tracking unit to this address. So MLflow will use the backend store and the artifact store that was configured
16:0016 phútfor this instance for this tracking server. So I don't need to specify here the backend store again and and the artifact store and we can check that. So
16:0916 phút, 9 giâyif we ask here the tracking Yuri it says that is this address which makes sense.
16:1416 phút, 14 giâyAnd then when I I list the experiments, I can see that the artifacts location is this local folder which is what I
16:2216 phút, 22 giâyconfigured for the tracking server. And if we check here the files, we can see that there are two new uh files.
16:2916 phút, 29 giâyActually there is this backend DB which is the SQL light DB that I configured uh for the server and then there is this
16:3616 phút, 36 giâyartifacts local which is was created by MLflow to store the artifacts for for all the runs.
16:4416 phút, 44 giâyLet's continue with this. I'm going to execute this code. It's the same code that I showed you before.
16:5116 phút, 51 giâyIt's saying that the artifact will be stored to this address uh to this sorry this path in in my local file system. We
16:5916 phút, 59 giâycan check that actually artifacts and yes here you can see that the artifacts actually only the model that I created
17:0817 phút, 8 giâyis being stored here but the metadata about the model is not here. Sorry, the metadata about the experiments is not
17:1517 phút, 15 giâyhere, right? That's why that's because MLflow is using this backend store to store the the metadata about the
17:2317 phút, 23 giâyexperiments. That that means the metrics, the parameters, the tags and so on. Okay.
17:3117 phút, 31 giâyNow I'm going to list the experiments.
17:3417 phút, 34 giâyThere are two experiments. The default one and the experiment that I just created. Now let's try to access the
17:4117 phút, 41 giâyMLflow model registry and place list the experiments uh sorry list the registered models and there are
17:5017 phút, 50 giâyno registered models and finally we can register one model.
17:5617 phút, 56 giâySo here I'm basically getting the information about the the first run of the experiment with ID1
18:0418 phút, 4 giâyand then I'm I'm pointing to this model UD which is uh the run ID and the path models and then I'm going to call this
18:1318 phút, 13 giâymodel Iris classifier and I also is doing uh basically what I asked it to do. So basically is
18:2118 phút, 21 giâyregistering a new model which is iris classifier and adding the version one to this to this model and this is the only
18:2818 phút, 28 giâyversion that is available so far. Let's check how this looks like. So for that we need to go uh to chrome.
18:3918 phút, 39 giâyOkay again if I try to launch this again I'm going to get this access denied.
18:4618 phút, 46 giây[snorts]
18:4618 phút, 46 giâyBut let's uh delete the cookies as clear browsing data.
18:5618 phút, 56 giâyAnd now I'm going to reload the page.
18:5918 phút, 59 giâyAnd I can find here the experiment ID one that I just created. And actually the model was registered to the registry. All the information as
19:0819 phút, 8 giâyexpected parameters metric. And regarding the model, I cannot register the model because it was already registered. If I click here, I can
19:1719 phút, 17 giâyaccess right there is the model registry. There is uh this model iris classifier and only one version was
19:2419 phút, 24 giâycreated so far. Okay, let's move on with the last example. First of all, I'm going to delete this file. So the third
Phân cảnh 3: Scenario 3 - Intro
19:3319 phút, 33 giâyscenario, remember that we are assuming here that there are multiple data scientists that are working on multiple ML models. In this scenario, there is a
19:4219 phút, 42 giâyrequirement for sharing the information about runs and experiments. Maybe one data scientist will start working on the
19:4919 phút, 49 giâymodel and maybe generate some runs and then another data scientist can continue exploring the modeling alternatives,
19:5819 phút, 58 giâytuning some hyperparameters or maybe trying a different model or different data set. Likewise, maybe there are some
20:0520 phút, 5 giâydata scientists in charge of building the model, but then a different person is in charge of deploying this model. So
20:1220 phút, 12 giâyusing the model registry is also requirement for this scenario. In this case, I decided to go with a setup in which we're going to use a tracking
20:2120 phút, 21 giâyserver. But this server will be launched remotely. So I'm going to use EC2 from AWS to launch a remote server. For the
20:2920 phút, 29 giâyback end store I'm going to use posgress DB is not SQL light DB. So this is a an error. And finally for the artifact
20:3820 phút, 38 giâystores I'm going to use S3. So also from AWS the experiments can be explored by accessing the robot server. I'm going to
20:4720 phút, 47 giâyshow you how. And yes for this example we are going to use AWS to host this remote server. So if you want to run
20:5520 phút, 55 giâythis example, you will need to have an account, an AWS account, you can create one and follow the steps described in
21:0421 phút, 4 giâythis file, MLflow on AWS. We explain you how to create the account and how to launch and configure the tracking
21:1121 phút, 11 giâyserver. You can find it here also inside 02 experiment tracking. There is this file. So this is in markdown. Here we
21:1921 phút, 19 giâyexplain right how to create the AS account. If you create a new AWS account, you can access some of the
21:2721 phút, 27 giâyproducts from from AWS services for free. This is called the free tire.
21:3221 phút, 32 giâyThere is always an option depending on the product. Some of the products are not included in the free tire, but for some products like EC2 and also RDS for
21:4221 phút, 42 giâythe databases, you can access some instances that you don't need to pay. at least you have a quarter like um for
21:4921 phút, 49 giâyexample in the case of RDS I think that you have 750 hours per year or per month I don't
21:5721 phút, 57 giâyremember and you won't be charged for that but yes of course this is a service it's a paid service so take into account
22:0422 phút, 4 giâythat you may be charged if you follow this tutorial be sure that you understand how this free tire works you
22:1222 phút, 12 giâycan read the information here in these two links if you want to understand more But uh I'm assuming that you have some
22:1822 phút, 18 giâyknowledge on AWS in order to avoid being charged for using the services. So here are the steps, right? First, we're going
22:2622 phút, 26 giâyto launch an EC2 instance. Then we need to create an S3 bucket to store the artifacts. We're going to create a
22:3322 phút, 33 giâyposgress SQL DB from RDS to be used as the backing store. And then configure this. And finally, we're going to
22:4222 phút, 42 giâyconnect to the EC2 instance using SSH and launch the tracking server. There we will store install all the dependencies
22:5122 phút, 51 giâyand launch the server. And finally, you can access the tracking server, the remote tracking server from your local machine and I'm going to show you how to
23:0023 phútdo that. Now, let's go to Chrome. You need to go to EC2 and launch a new instance. So this is the EC2 console.
Phân cảnh 4: Scenario 3 - AWS Setup
23:1023 phút, 10 giâyHere you have an option to launch a new instance. For this uh let's call it MLflow server or MF tracking server.
23:2023 phút, 20 giâyI'm going to use an Amazon Linux 2 operating system which is free tire editionable. So that means that it's
23:2623 phút, 26 giâyincluded in the free tire. H there are other options like for example you have this one. You can also use YUbuntu if
23:3423 phút, 34 giâyyou want. But for this let's choose Amazon Linux 2. And then uh for the instance type I'm going to use the T2
23:4123 phút, 41 giâymicro which is also free tire elishable but there's other option for example T1 micro which is a smaller machine. And then you will need to create a key pair.
23:5123 phút, 51 giâyFor this you just click on create key pair. And here you can put for example MLO key pair. I'm going to create an RSA encrypted private key and public key.
24:0324 phút, 3 giâyAnd uh I want to save it using this format PM. Click here and then it would download this uh key. I have already
24:1224 phút, 12 giâycreated it. So I'm I'm just going to use the one that I created before. And this is required because later we will
24:1924 phút, 19 giâyconnect to this instance using SSH. So to log into the machines, you need the key pair, right? These are the
24:2724 phút, 27 giâycredential that allows you to access the EC2 instance. The rest of the configuration can be let with the default values. And now I'm going to
24:3624 phút, 36 giâylaunch the instance. This is going to take some time. So the instance was already launched. You can see here that is in a state pending. So this is going
24:4424 phút, 44 giâyto take some time to fully launch the instance. We can already explore the instance. If you click here and the first thing that we need to configure in
24:5324 phút, 53 giâythe security here, you should find yes the security group. You can see that this security group was created
25:0025 phútautomatically and it's called launch wizard 6. If you click here, you can see that there is only one inbound rule here
25:0925 phút, 9 giâythat allows connecting through SSH. But this is needed to access the machine.
25:1425 phút, 14 giâyBut I'm going to edit this rule and add a new rule. So we can connect also through HTTP connection. So here I'm
25:2125 phút, 21 giâygoing to create a custom TCP in the port 5000 which is where I'm planning to launch the MLflow server and I'm going
25:2925 phút, 29 giâyto allow access for any IP. You can configure it to accept connection from
25:3525 phút, 35 giâyany IP or from IPv version 4 or IP version 6 or even if you want to restrict the access you can select your
25:4325 phút, 43 giâyown IP. So the instance will be only accessible from your local machine but I'm going to use just allow connection
25:5125 phút, 51 giâyfor all the IPs. I save the rules and if we go back to the dashboard instances.
25:5825 phút, 58 giâyOkay, we can see that this new instance is already running. All the details about the instance can be accessed here.
Phân cảnh 5: Creating an S3 bucket
26:0426 phút, 4 giâySo the next step will be to create an S3 bucket and for that we need to go to S3.
26:1026 phút, 10 giâyThis is the S3 console and if you click here you can access the buckets. So there are no buckets so far. I'm going
26:1826 phút, 18 giâyto create one. I'm going to call it MLflow artifacts removed. Take into account that here you can read the rules
26:2526 phút, 25 giâyfor naming S3 buckets. There are a few rules that you need to follow. For example, the bucket name must be between
26:3226 phút, 32 giâythree and 63 characters long. One important thing that you need to consider is that the back end names must
26:3926 phút, 39 giâybe unique across all AWS accounts in all AWS regions. What it means is that if you are trying to create the bucket on
26:4726 phút, 47 giâythe same region, you won't be able to create the bucket with this name because I already took it and actually I guess that if I try to name it MLflow, it
26:5626 phút, 56 giâywould complain because I guess that somebody else already created a folder called MLflow. Let's try it. Yes. So we
27:0327 phút, 3 giâycan see bucket with the same name array exist. But if I'm lucky enough, nobody created the folder called MLflow artifacts remote. Let's create it.
27:1427 phút, 14 giâyYes, I was lucky. Remember the name of this folder because you will need it later to configure the server. Right? So I'm going to keep track of this in my
27:2227 phút, 22 giâynotes. And now let's move on to the next step which is creating the Postgress SQL
Phân cảnh 6: Creating an RDS instance
27:2927 phút, 29 giâyDB. For this we need to go to the RDS console. Okay. So if I click here I can
27:3727 phút, 37 giâycreate a new database but okay not from here because this is a multiAC deployment. I just going to create a
27:4427 phút, 44 giâydatabase here. I'm going to select the standard create here. I I want the posgress SQL DB.
27:5227 phút, 52 giâyHere you have the the templates for free tier and then the name of the instance I'm going to call MLflow database.
28:0428 phút, 4 giâyThe master username I'm going to use MLflow just MLflow. I'm going to ask RDS to create a password automatically to
28:1228 phút, 12 giâygenerate the password because I I don't want to think about the password now.
28:1628 phút, 16 giâyAnd here you can see that the only two instances for this DB that are available are the T3 micro and the T4G micro. I'm
28:2528 phút, 25 giâyokay with this one. So I'm going to continue storage. This is okay for now.
28:3128 phút, 31 giâyAnd for connectivity, yes, I'm going to let all the default values. I'm not going to allow public access to this
28:4028 phút, 40 giâydatabase because I only want the EC2 instance to reach this database. So I'm going to select the default value for
28:4928 phút, 49 giâythe BPC. I'm going to use the default BPC because here is where I launch also the EC2 instance. So I need later to
28:5828 phút, 58 giâyupdate the security group. But at least I know that the DB and the EC2 instance live on the same VPC. Okay. So they can
29:0629 phút, 6 giâysee each other and then additional configuration. We can see that the port that will be used for this database is 5432. Okay, sorry I just changed it.
29:1729 phút, 17 giâyThat was a mistake. So this is default value for Postgres. So I'm going to add that the default value here. I want to
29:2429 phút, 24 giâyrequire password authentication for this database. And in additional configuration, we need to make a few changes here. I'm going to put the name
29:3329 phút, 33 giâyof the first database is going to be used as the table to store all the metadata about experiments. So you need
29:4129 phút, 41 giâyto specify a name here otherwise RDS is not going to create the database for you. You need to remember to specify a
29:4829 phút, 48 giâyname here and also keep track of this name because we will need it later. And that's it. I think that we can we are good with just creating the database.
29:5929 phút, 59 giâyCreating the database would take some time, but we can check maybe a few things in the meanwhile. Remember to take note about the information that I
30:0830 phút, 8 giâyshowed you before. One of these information that is important, RDS is telling you here in this message. So, it's saying that the database will be
30:1530 phút, 15 giâylaunching a few minutes and that they have already generated a password, a master password for your database. But the thing that you need to consider here
30:2330 phút, 23 giâyis that this is the only time you will be able to view this password. You need to copy this password and save it. So we're going to click here to view the
30:3130 phút, 31 giâycredentials and this is the password. So I'm going to keep note of the usernameflow and this is the password I'm going to copy and also the name of the database was malflow_b.
30:4230 phút, 42 giâyOkay. So if we click here this is still in status creating. So after some time here in endpoint we should see the
30:4930 phút, 49 giâyendpoint that we will use to connect to this database and the port which we already know that is 5432. Here you can find the security group.
30:5830 phút, 58 giâyRemember that we are using the default one but I want to make a change here. So let's click on the security group. If
31:0531 phút, 5 giâyyou check the inbounds rules in your case maybe it's different but let's delete this so you can see. So you probably will see only this rule but you
31:1431 phút, 14 giâyneed to add another rule to allow uh the EC2 instance to connect to the database.
31:2031 phút, 20 giâySo for that you need to look for posgress. Okay, through SQL and you can see here that it's going to access the DB on this port which is expected. This
31:2931 phút, 29 giâyis the port that we selected for the DB and here we can select the launch wizard number five. If you remember this is the
31:3831 phút, 38 giâysecurity group that we was created automatically when we launched the EC2 instance. That means that the EC2 instance can access the DB by accessing
31:4731 phút, 47 giâythis port 5432. I'm going to save the rules. Let's go back to RDS now to see if the database was already created.
31:5831 phút, 58 giâyDB instances is still being configured.
32:0132 phút, 1 giâyI'm going to click here. But already we can find here the endpoint. I'm going to take note of this endpoint because I will need it later. And uh that's pretty
32:1032 phút, 10 giâymuch all. This is going to take some time to finish the configuration, but we can already move on to the EC2 instance
32:1732 phút, 17 giâyand configure it. So if we go to instances here we can see that is only one instance that is running. I'm going
32:2432 phút, 24 giâyto click on this and here you have an option to connect to this instance. I'm going to click here. So there are
32:3232 phút, 32 giâydifferent options to connect to the instance. I will recommend this one. If you instance connect which is the easiest one otherwise you can connect
32:4032 phút, 40 giâythrough SSH. For this, you will need to use the key pair that we created at the beginning and use this command here to
32:4832 phút, 48 giâyconnect to the EC2 instance. So, you just copy this and paste it into your terminal. Then, you will access to this machine. But I'm going to just connect from here. This is the same thing.
32:5732 phút, 57 giâyBasically, you would connect to the instance and open a terminal. Okay. So, we have just accessed the Amazon Linux 2
33:0533 phút, 5 giâyinstance. And here we need to install a few things. First, I'm going to run an update on the machine.
33:1333 phút, 13 giâyYes. Now, I want to install a few packages.
33:2033 phút, 20 giâyLet's try to that. So, pip tree install malflow motor tree and this library
33:3033 phút, 30 giâywhich has a name that I don't want to make a mistake. So, py cycle pg2 binary.
33:3633 phút, 36 giâySo these are the packages that are needed to run MLflow to connect to AWS which is the artifact store to S3 sorry
33:4333 phút, 43 giâyand also for the connecting to the postgress DV.
33:5033 phút, 50 giâySo now if we try running SOS so this is already configured and installed the AS command line interface here in this
33:5933 phút, 59 giâyinstance. So we can access for example can list the buckets that are available for this account on S3. We're just running AWS S3 L. So we got this error.
34:0934 phút, 9 giâyIt says un en unable to locate credential. You can configure credential by running AWS configure. So let's do this
34:1734 phút, 17 giâyconfigure. You will need to input your AWS access key. Later you will be asked also to input your secret access key. So let's do that. So secret access key.
34:2834 phút, 28 giâyThen a default region you can let this unchanged. and also the output format. You can also let the value unchanged.
34:3634 phút, 36 giâyLet me just configure that one second.
34:3934 phút, 39 giâyOkay, I just configured the instance with my credentials. And now if we run AWS S3 LS, we can see that the S3 bucket
34:4834 phút, 48 giâythat we created before can be accessed from this. And actually we can list the objects that are available in this S3
34:5534 phút, 55 giâybucket. In this case, the bucket is empty. So we are not going to do anything. The next step will be to run the server. For that, let me just copy
35:0435 phút, 4 giâythis and paste it. So yes, there are multiple things that you need to change from this. First, if you remember, here
Phân cảnh 7: Scenario 3 - MLflow on AWS
35:1135 phút, 11 giâyis Postgress Q SQL. This is an error. I need to change this here. Now you need
35:1835 phút, 18 giâyto change the D user. I ask you to take note about this. In my case, I configured this name flow for the user.
35:2635 phút, 26 giâyThe DB password was created automatically by RDS and I copied this here on my notes. I'm going to paste it.
35:3435 phút, 34 giâyThe database endpoint also remember I asked you to take note of the endpoint in my case is this one. And the DB name
35:4335 phút, 43 giâyremember it was MLflow DB. And finally for the artifact store remember that we created this bucket.
35:5335 phút, 53 giâyOkay. So we can execute this taking some time. We have the DB is not ready yet. Let's check that.
36:0436 phút, 4 giâyThe DB is ready. Yes, it's available.
36:0636 phút, 6 giâyI'm going to run this again. So the problem was the configuration for the security group. So here I show you that
36:1436 phút, 14 giâywe need to add this root posress SQL type of connection port. But I choose the wrong security group. So if we did
36:2236 phút, 22 giâythis here, choose launch wizard number five, which was not the latest one. The latest one was launch wizard number six,
36:3136 phút, 31 giâywhich is the security group that was automatically created for the EC2 instance that I created before. So this is the right one. If you save this,
36:4036 phút, 40 giâythere are no changes. And now I launched the same command. You can see Emma flow will start initializing the database. In
36:4936 phút, 49 giâythis case, it's a posgress database. So, but this looks very similar to what we saw when we launched the tracking server locally using the SQL light DB, right?
36:5836 phút, 58 giâySo, it's initializing the tables and adding some metadata here, launching this server on this host. If we want to
37:0537 phút, 5 giâyaccess the the tracking server from your local machine, you just need to go to this instance and here in the information of this instance, you will
37:1337 phút, 13 giâyfind the public DNS. So copy this then paste it here and you need to add the
37:2037 phút, 20 giâyport which is 5,000 and that's it. Now you have configured MLflow to run on AWS
37:2737 phút, 27 giâyusing SQL DB which is a possess DB for the backend store and using S3 for the
37:3437 phút, 34 giâyartifact store. You can share this instance with other data scientist. Let me show you how to access MLflow
37:4237 phút, 42 giâytraining server. So for that we need to go back to Visual Studio. We are back to this notebook scenario 3 and we need to provide some credentials for AWS.
37:5237 phút, 52 giâyActually I'm not going to do that just to show you because this is a common problem also that you forgot to configure your credentials. I'm going to
38:0038 phútjust paste this. Let's remove the HTTP and the trading slash here. And this is
38:0738 phút, 7 giâythe public DNS of my EC2 instance. So I'm going to set the tracking unit to HTTP public DNS of the tracking server and the port 5000. Let's execute this.
38:1838 phút, 18 giâyOkay. If I ask what is the tracking UR now it's pointing to this address. Make sure that this is a valid URL. For example, if you add something here like
38:2738 phút, 27 giâyhttp and then when you ask for the tracking you will see that this is not correct.
38:3438 phút, 34 giâySo don't make that mistake. Okay. So now if I list the experiments, it will interact with the tracking server for
38:4138 phút, 41 giâythe first time. So now this is going to take some time and you can see here it's saying that there is only one experiment. This experiment zero which
38:5038 phút, 50 giâyis called the default experiment. Let's run also this code to train the model.
38:5638 phút, 56 giâyCreate this experiment at the run and metrics and then log the model to MLflow. So it's taking a bit more time.
39:0439 phút, 4 giâyIf you remember before it took two seconds but now it's interacting with the remote server. So it's taking more than 10 seconds and yes this is the
39:1239 phút, 12 giâyerror that I mentioned before. So it's saying okay it failed to upload this requirements txt file. Basically MLflow
39:2039 phút, 20 giâywas trying to upload the model that we set to S3 and it says the provided token expired. Okay. So is basically that the
39:2939 phút, 29 giâycredentials were not configured even though you launch the servers on EC2 and you configure the access of this EC2
39:3739 phút, 37 giâyinstance into the RDS database and to the S3 bucket. You need to do the same on your local host because MLflow will
39:4639 phút, 46 giâyuse AWS credentials to access the S3 bucket. That's why it's important to and let me I'm going to just restore this.
39:5439 phút, 54 giâySo it's important to provide this environment variable AWS profile. I have already configured mine. I'm going to
40:0240 phút, 2 giâypass the name of my profile. Another alternative will be to pass the AWS credentials here. But I have used AWS
40:1040 phút, 10 giâyconfigure on my terminal to configure a profile. So I just need to point to the profile and not need to pass the credentials as environment variables.
40:1940 phút, 19 giâyLet's execute this one more time. And now let's see what happens. So again, this is going to take more time because
40:2640 phút, 26 giâynow it's communicating to the remote server. Hopefully it will work. Yes, we can see that now the artifacts were
40:3440 phút, 34 giâystored uh to this folder. Let's check that. Need to go back to Chrome. And if we go here to S3
40:4440 phút, 44 giâyand find the artifacts stored and here there is the folder for the experiment one. There's this new run on experiment
40:5240 phút, 52 giâyone and on artifacts you will find this folder models and inside you can find all the information about the model including the pickle file ML model file and the environment.
41:0341 phút, 3 giâyOkay now I can list the experiments here I can also um here in instantiate an
41:1041 phút, 10 giâyMLflow client and list what are the registered models. So there are no models so far registered and I can
41:1741 phút, 17 giâyregister one new model. Okay, so it works. And uh finally, let me show you just how it looks like on the MLflow UI.
41:2741 phút, 27 giâySo to check that all these operations are being tracked by MLflow. So here you can find experiment number one. Let me
41:3541 phút, 35 giâythis. And yes, the first run, remember that it failed because I didn't configure the AWS credentials. So I'm
41:4241 phút, 42 giâygoing to delete this one. But the second run here was successful. And you can see
41:4841 phút, 48 giâytook around 10 seconds to finish. There is this model that you can see was stored on this remote artifact store in
41:5641 phút, 56 giâyS3. Here you can find the artifacts and so and also the model was registered into the model registry which can also
42:0342 phút, 3 giâybe accessed here. There is a version one. Okay, that was it regarding the demo. Now we can continue with the presentation.