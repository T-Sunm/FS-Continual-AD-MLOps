Phân cảnh 1: Introduction
0:000 giâywelcome everyone in this video we will talk about model management when we talk about machine learning life cycle we refer to the multiple steps that are
Phân cảnh 2: Introduction of machine learning lifecycle
0:088 giâyneeded in order to build and maintain a machine learning model this diagram was took from the neptune.ai blog i
0:1717 giâyencourage you to take a look at this blog because it contains many interesting articles around mlapps so here you can see that experiment
0:2424 giâytracking is just a subset of mlaps but there is another area called modern management which covers experiment
0:3232 giâytracking and model versioning model deployment and also the scaling of the hardware in the previous video i show you that
0:4141 giâyyou can use ml flow to track your experiments so with range from models we tuned their hyper parameters we
0:4848 giâyevaluated the model and then logged some metrics parameters and all the information needed about the experiment
0:5555 giâyto email flow once we finish with this experiment tracking stage it means that we are happy with the model and then we
1:041 phút, 4 giâystart thinking about saving this model someplace and you have some kind of versioning after that we will like to
1:111 phút, 11 giâydeploy the model and then we maybe realize that the model needs to be updated in order to scale finally once
1:191 phút, 19 giâywe deploy the model the prediction monitoring stage starts in this part we will focus on the model management i
1:271 phút, 27 giâywill show you how to manage your models using ml flow and how to deploy your models also from ml flow
Phân cảnh 3: Model management
1:371 phút, 37 giâysimilarly to what we saw in the previous videos about experiment tracking and how
1:431 phút, 43 giâyto use excel or any spreadsheet as a basic version of experiment tracking we
1:501 phút, 50 giâycan use folder system as a very basic way of managing your model versions in this case we also
1:591 phút, 59 giâyidentify a few problems commonly these files or these directories are created manually and this process is error prone
2:082 phút, 8 giâyso it is possible that accidentally you end up overriding an old model also there is no clear versioning of your
2:162 phút, 16 giâymodels sometimes the name of the folder will indicate the version of the model but as soon as we start growing the
2:232 phút, 23 giâynumber of models we end up on a very confusing versioning system finally there is no modern lineage which means
2:312 phút, 31 giâythat it's not easy to understand how all these models were created what were the hyper parameters used what were the data
2:402 phút, 40 giâythe training and motivation or test data sets that we're using to train and evaluate this model let's see how can we
2:482 phút, 48 giâydo modern management with mlflow this is the code that we used previously to train and save the linear regression
Phân cảnh 4: Model management in MLflow
2:562 phút, 56 giâymodel locally in this folder called models so here we are passing the dick vectorizer and the linear regression
3:043 phút, 4 giâymodel as a tuple and we are saving it with pico later i show you how to lock all the information about the
3:123 phút, 12 giâytraining to ml flow doing some tags i was posting the trinidad validation datasets path to
3:193 phút, 19 giâymls law and also this is a code that we used previously to train the linear regression model and
3:273 phút, 27 giâyas you remember we also saved this model to a local folder using picon i also show you how to log some
3:353 phút, 35 giâyparameters and metrics to ml flow but in this case we didn't save the model so let's try to save the model using the
3:433 phút, 43 giâymost basic version which is saving the model as an artifact so for that we need to call mlflow and
3:513 phút, 51 giâythere is a method called log artifact this method takes as input local path
3:583 phút, 58 giâywhich is the location of the artifact in this case it's models and the name of the file is lien
4:054 phút, 5 giâyregulation dot pin and then you need to pass also a nerdy fart path which is the locations in which ml flow
4:144 phút, 14 giâywill save your model let's run this code here we can find the new run that was
4:224 phút, 22 giâygenerated just second seven seconds before and as you can see the parameters were locked in metrics
4:294 phút, 29 giâyattacks but there is also a new folder in artifacts which is called model speaker inside you can find the file
4:374 phút, 37 giâythat was saved with pico if a data scientist wants to get access to this model you can just download the
4:454 phút, 45 giâyfile from here and if the data scientist knows how to run this model we'll be able to maybe make some predictions
4:544 phút, 54 giâyright the thing is it will be nice to have a better way to save your models in a way that can be
5:015 phút, 1 giâyeasily run after that so let me show you the second way of logging models with demo flow so
Phân cảnh 5: Logging models in MLflow
5:095 phút, 9 giâylet's just start a new run and i'm going to choose use the same code that we were using to train the
5:175 phút, 17 giâyhd boost with the hyper parameters that we found after the parameter search i'm gonna log the parameters you can also
5:265 phút, 26 giâyuse ml flow log params and you just can pass this dictionary with all the params
5:335 phút, 33 giâyinstead of logging each parameter one by one you can call this method that is you know has an s here it's like a plural
5:415 phút, 41 giâyand then you just need to pass the dictionary with all the parameters i'm logging the metric and now let's load the model for this you need to call
5:495 phút, 49 giâymlflow the then the framework that you are using to train the model in this case is actually boost and then log
5:565 phút, 56 giâymodel this method will check the model as input and then again the artifact path in this case models
6:056 phút, 5 giâyand workflow so this is gonna take some time because we are running the
6:116 phút, 11 giâymodel for 1000 iteration let's just wait so we are blocked to the mflow ui and
6:196 phút, 19 giâylet's check the run so i haven't disabled the auto login so as you can see a bunch of parameters and metrics
6:286 phút, 28 giâywere locked automatically furthermore you can see that the model was locked twice because the first one is the auto login was
6:366 phút, 36 giâysaved the model as an email flow model and then we also use the method log model and save the model to these other
6:436 phút, 43 giâymodels underscore ml flow so just ignore that but let's take a look at this if we save the model using this method you can
6:516 phút, 51 giâysee that a bunch of files are saved here the most important one is this file called ml model which is created by
6:596 phút, 59 giâymlflow to store information about the model itself for example the artifact path indicates where the model lives and
7:077 phút, 7 giâythen there is a list of flavors that are available for this model by default all the models are available have this python function flavor included which
7:167 phút, 16 giâymeans that your model can be loaded as just a python method the second flavor is actually boost so basically it means that you can also load this model as an
7:257 phút, 25 giâyactually boost object you can see that the ml flow stores information about for example the python version here or the actual boost library version and
7:347 phút, 34 giâyfurthermore there is this conde yaml file which basically indicates the environment in which your model has to
7:417 phút, 41 giâybe run for example it includes the version of xeboost cycle learned which was used in the notebook also pandas and all flow so in
7:507 phút, 50 giâythis case psychic learn is actually is not needed for this model but ml flow tries to infer the dependencies from
7:587 phút, 58 giâyyour content environment so it's assuming mlflow was assuming that this library was also needed you can edit
8:058 phút, 5 giâythis modify it it also saves the version of python as you can see here in case you don't use conda you can also also access the
8:138 phút, 13 giâyrequirements.txt file which contains the same dependencies but in this case the python version is not indicated so
8:218 phút, 21 giâylet me just try this one more time but i'm gonna disable the auto login just to avoid logging the model twice and i'm
8:288 phút, 28 giâygonna add one step to also lock the preprocessor because if you remember at the beginning we were using dict
8:368 phút, 36 giâyvectorizer to generate features out of the initial data set from the new york city taxi it's a good idea to save it as
8:458 phút, 45 giâypart of the artifacts because in the future we want to make predictions with this model and we have the raw data we will need to pre-process that data the
8:548 phút, 54 giâysame way that we did with the training set and that's why it would be useful to save the preprocessor here so let's go
9:019 phút, 1 giâyback to the code we are back here to visual studio and i'm gonna disable the auto locking
9:099 phút, 9 giâystill true this means that mlflow is not going to track any parameters automatically and so this is a code that
9:179 phút, 17 giâywe were modifying before we are logging here the best parameters the metric and the model i'm going to add another step
9:259 phút, 25 giâyhere to load the preprocessor so ml flow in this case is log artifact right i'm going to save it as a just as an
9:349 phút, 34 giâyartifact the local path let's say that i'm gonna save it in models preprocessor dot p and the artifact path
9:439 phút, 43 giâyuh will be yes let's call preprocessor okay now i'm going to save the model the
9:519 phút, 51 giâypreprocessors with pico this is mouse this is a binary
10:0010 phútand now i'm going to use pickle dump and the dictatorizer object was
10:0610 phút, 6 giâycalled db and now file out okay let's run this
10:1510 phút, 15 giâyso we need to refresh this and yes we can see now there is only one model saved here the
10:2210 phút, 22 giâyrun has just finished only seven parameters were locked which are the parameters we passed to the lock
10:2910 phút, 29 giâybalance method and only one metric and here you can see that now there is only one model being saved and also the preprocessor was saved here as an
10:3810 phút, 38 giâyartifact so later we can load this preprocessor to preprocess the prediction data and then pass it through the actual boost model if you want to
10:4610 phút, 46 giâymake predictions with the model then it becomes handy to take a look at this section because mlflow automatically
10:5410 phút, 54 giâygenerates these code snippets to make predictions for example the first example shows you how to make predictions on a spark data frame and
11:0311 phút, 3 giâythe second example shows you how to make predictions on a pandas data frame so the two examples are very similar the first thing you need to
11:1011 phút, 10 giâypass to the ml flow is the run id or actually the this is the model uri it is the unique
11:2011 phút, 20 giâyresource identifier mlflow uses this string to identify your model and basically in this case you are pointing
11:2811 phút, 28 giâyto a run this is the run id and inside this run you are looking for this folder in the artifacts and then you use this
11:3611 phút, 36 giâymethod and flow python spark udf to lock your model as a python function and use
11:4311 phút, 43 giâyit in spark to make predictions the second example as i mentioned is very similar but the difference is that
11:5011 phút, 50 giâyhere you use this method python dot load model and this loads the model as a python function that later can be used
11:5911 phút, 59 giâyto make predictions with panels let's copy this and check it i'm going to paste the code here and we
Phân cảnh 6: Making predictions using information from MLflow artifact
12:0612 phút, 6 giâydon't need to import our flow because we already did that and i'm gonna just remove this part okay i'm running this
12:1312 phút, 13 giâyand that's it because i connect i'm connected to the ml flow so the model was loaded
12:2012 phút, 20 giâyand this model if you check it you will find that it's an object of type mlflow file font dot load model so this is
12:2912 phút, 29 giâybasically a python function instead of this we can load the model as a next boost model because as i
12:3712 phút, 37 giâymentioned before ml flow saves these mods and it makes it possible for you to load it in two
12:4512 phút, 45 giâydifferent flavors the first one is python function which is what we just did but let's try to load it using the actual boost flavor for that i need to
12:5312 phút, 53 giâycall emerald flow actually boost load model and then i need to pass the name of the model yuri the model yuri okay i
13:0213 phút, 2 giâyhave today here basically is this string execute this
13:0813 phút, 8 giâyand now achieve model is an object of type actually post core booster so
13:1513 phút, 15 giâybasically this is an active boost object now we can make predictions with this model you can actually access the methods of this model you can see here
13:2413 phút, 24 giâyfor example best scores best entry limit get score and save model so this is an
13:3113 phút, 31 giâyactual boost object i'm gonna make predictions and for that actually we have the code around here we
13:3913 phút, 39 giâyyes booster predict copy this instead of booster we will call the
13:4613 phút, 46 giâyobject that we just called before and after a few seconds we have our predictions
13:5513 phút, 55 giâylet's check the first the top 10 predictions here you can see that the model was making the predictions and actually this should be it should match
14:0414 phút, 4 giâythe same values that we got with the previous model with this booster so let's do a quick recap of today's
Phân cảnh 7: Recap
14:1214 phút, 12 giâyvideo i just show you how to lock models with ml flow and we tried two different ways of saving the model the first one
14:2014 phút, 20 giâyis using this method log artifact that basically will consider your model as just another artifact from the run and
14:2814 phút, 28 giâywe also saw that this was not very useful instead we tried to lock the model using this method called log model
14:3614 phút, 36 giâyand in that case we also saw that ml flow was storing more information about this model that was being saved that
14:4314 phút, 43 giâylater allowed us to load it very easily so for example if you have a model from any of these frameworks actually this is
14:5214 phút, 52 giâynot the complete list of frameworks that are supported by mlflow but if you see all these frameworks on the left they
14:5814 phút, 58 giâyare supported by ml flow so in all these cases you can train a model with for example tensorflow and then you can call
15:0615 phút, 6 giâythe method log model and the model will be saved into the ml flow model format which as i showed you before before it
15:1415 phút, 14 giâyis just a convention of files thanks to this way of saving the model you can later access this model using different
15:2215 phút, 22 giâyflavors for example you can read the model as a python function or as a flavor like in this case a secular model
15:3115 phút, 31 giâyif you were using psychic learn to train them all and this i show you that make it super easy to retreat your model and
15:3815 phút, 38 giâymake predictions on a new dataset so you can later deploy this model as a python function or in a docker container in
15:4715 phút, 47 giâyjupyter notebook or maybe as a batch shop in spark furthermore you can load this model on a qranitus cluster or
15:5615 phút, 56 giâydeploy to different cloud environments like amazon sagemaker or microsoft azure
16:0316 phút, 3 giâyin the next video we will talk about the model for registry which is another important part of ml flow which allows
16:1116 phút, 11 giâyyou to have an organized set of models or versions of models and to decide which models are ready to production
16:1816 phút, 18 giâywhich models should be archived and so on