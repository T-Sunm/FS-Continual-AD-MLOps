Phân cảnh 1: Introduction
0:000 giâyhello everyone and welcome back in this video i want to talk about the model registry imagine that you are working on
Phân cảnh 2: Motivation
0:077 giâya tech company and that a data scientist that is working with you has been implemented a machine learning model so
0:1414 giâyafter some time he came up with a new version of the model he is happy with the performance of this new model so he
0:2222 giâydecided to send you an email asking you to deploy this model in production so you are basically a deployment engineer
0:3030 giâymaybe you work as a ml engineer or mlabs engineer and your task basically is to take this model and to run it in the
0:3838 giâyproduction environment but probably after you receive this email you will start asking some questions for example
0:4545 giâyyou may be wondering what has changed from the previous version of the model to the new one should i update the hyper
0:5353 giâyparameters of the model in production is there any pre-processing needed to run this model or what is the environment in
1:011 phút, 1 giâywhich this model should run what are the dependencies and what are the version of those libraries so all these questions
1:091 phút, 9 giâyare not included in this email and you may start replying back and forth with the data scientist to get access to all
1:171 phút, 17 giâythis information as you can see this is not very efficient and also imagine that you have some incident in production and
1:251 phút, 25 giâyyou need to roll back the model so then you will start looking into your email inbox trying to find what was the
1:331 phút, 33 giâyprevious production version in some cases maybe you won't be able to run this model again so maybe you even want
1:401 phút, 40 giâyto retrain the model from scratch but it's there is no clear link between the model and the code that was used to
1:481 phút, 48 giâytrain the model or what was the data set hyper parameters and so on if you are lucky enough the data scientist has
1:561 phút, 56 giâystored all this information in a tool for experiment tracking like ml flow but let me show you how the model registry
2:052 phút, 5 giâycan make this process much easier so in the previous videos we explored how to lock the experiment data for
Phân cảnh 3: Model registry
2:152 phút, 15 giâyexample we were able to log parameters metrics artifacts and even models that
2:212 phút, 21 giâywere generated in an ml experiment for this we were basically using a tracking server that was running locally and we
2:302 phút, 30 giâysent and stored a bunch of experiment runs and models after some time you will start growing the numbers of models that
2:382 phút, 38 giâyyou have in your mlflow tracking server you may decide that some of these models are ready for production in that case
2:462 phút, 46 giâyyou can register those models into the ml flow model registry that way if a
2:532 phút, 53 giâydeployment engineer has to decide what are the models that are ready for production they can just take a look at
3:003 phútthe model registry because here is the place in which all the models that are production ready should be stored and
3:083 phút, 8 giâythe communication between the person that is in charge of building the model and the person that is in charge of deploying this model can be improved as
3:163 phút, 16 giâyyou can see the model registry contains different stages so actually the data scientist is not in charge of deploying
3:233 phút, 23 giâythe model the data scientist only decides what are the models that are ready for production once the model is registered in the model registry the
3:323 phút, 32 giâydeployment engineer can take a look at those models inspect what are the hyper parameters that were used what is the
3:393 phút, 39 giâysize of the model the performance and so on and based on that they may decide to move this model between the different
3:463 phút, 46 giâystages so some models that may be ready for production can be assigned to a staging the current model that is being
3:543 phút, 54 giâyused in production can be moved to the production stage and finally after some time you may decide to archive some of
4:014 phút, 1 giâythese models but you can always retrieve those models from the archive stage and move them back to production if you need
4:084 phút, 8 giâyto roll back some deployment let me just clarify one point the model registry is actually not deploying any model the
4:174 phút, 17 giâymodel registry only lists what are the models that are production-ready and the stages are just labels that are assigned
4:244 phút, 24 giâyto the models so actually you need to complement the model registry with some cicd code for example in order to do the
4:324 phút, 32 giâyactual deployment of those models okay we are back to ml flow so this is a ui and as you can see here i have
Phân cảnh 4: Model analysis
4:404 phút, 40 giâytrained four new models from scikit-learn i basically enabled and auto login and then i have trained a
4:504 phút, 50 giâylinear super vector regressor and extra trees regressor grain boosting regressor from second learn and also a random forest
4:594 phút, 59 giâyregressor and the auto login already has saved the four models you can see and this is the
5:085 phút, 8 giâyerror on the test set so if we sort these models based on the error we can see that echibus is still the best
5:165 phút, 16 giâyperformer followed by a secular model which is in this case the let me see is the gradient boosting regressor and
5:265 phút, 26 giâynext is random forest okay so let's take a look at these three models
5:335 phút, 33 giâyso the idea now is that we have let's say finished the first experimentation
5:395 phút, 39 giâyrun now we want to identify which are the models that are ready to be deployed in production we are a data scientist
5:475 phút, 47 giâythat has been working on this problem and as you can see the first is the actual boost model so what i'm gonna
5:545 phút, 54 giâylook specifically about this round is the duration we can see here that the model was trained in around three minutes so this is important information
6:036 phút, 3 giâybecause later this will allow us to understand which model actually makes more sense to be promoted to the production environment right for example
6:116 phút, 11 giâyi can see that this model has achieved the lowest error another important detail here is that the size of the
6:186 phút, 18 giâymodel is nine megabytes okay just remember this so around three minutes the error is six foot three and the size
6:266 phút, 26 giâyis nine megabytes if we go to the second best model in this case is the gradient boosting regressor
6:346 phút, 34 giâyand the error metric is 6.7 so it's a slightly higher error compared to the actual boost model but here you can see
6:426 phút, 42 giâythat it only took 3.6 seconds to train okay versus 3 minutes of course this is just a toy example but this is the kind
6:506 phút, 50 giâyof information that you need to consider when you are evaluating you know between different models to be deployed in production and let's also let's check
6:596 phút, 59 giâythe size so you can see that it's also quite a light model the size is only 115
7:067 phút, 6 giâykilobytes and if you remember here the actual model is the size is nine megabytes so it's quite smaller and
7:157 phút, 15 giâyfinally in the case of the third model this is the random forest regressor and we already can see that it took around
7:227 phút, 22 giâyseven minutes to train so it's much slower compared to the other two models this of course in production won't make
7:307 phút, 30 giâythe difference but typically you know the models that train during a longer period of time tend to be you know more complex so the size of the model will be
7:387 phút, 38 giâybigger and the metric yes it's slightly worse compared to the gradient boosting regressor and finally the size of the
7:467 phút, 46 giâymodel yes this is much bigger is 460 megabytes so based on all this information what i will decide actually
Phân cảnh 5: Promoting selected model to model registry
7:547 phút, 54 giâyis that i'm gonna promote the boost model to the modern registry and i will also promote this gradient boosted
8:038 phút, 3 giâyregressor to a staging so to do that i just need to click here on the model and there is a button here you can if you
8:118 phút, 11 giâyremember this is the section that contains also the snippets to make predictions using your model i'm going to click on this button over here to
8:208 phút, 20 giâyregister them all first of all we need to select the model so we haven't registered any model so far so we will
8:278 phút, 27 giâyneed to create a new one i'm going to call this new york city taxi recursion
8:358 phút, 35 giâyso i'm going to register that's it and now you can see that the bottom has disappeared but instead we have here a
8:428 phút, 42 giâylink to the register model but let's first register the second model and in this case we don't need to create
8:498 phút, 49 giâya new model we're gonna register using the same name and there you go so now i'm gonna click here and
8:578 phút, 57 giâyokay so here is the model registry tab so before remember we were on the experiments tab in which you have the
9:059 phút, 5 giâylist of experiments and run but now we moved into this model registry tab so here you have the list of all the
9:139 phút, 13 giâyregistered models and there is only one this new york city taxi regressor that i have just registered and it says that there are two different versions of this
9:229 phút, 22 giâymodel if we click on on on the link we can enter to the register model details right so here you can include some
9:309 phút, 30 giâydescription for example this is the new york city taxi predictor for trip duration
9:399 phút, 39 giâyokay some basic explanation of the model you can also add some tags here if you want to easily search for models and
9:479 phút, 47 giâyretrieve them and here is the list of all the available versions for this mod so you can see that i'm also automatically assigned different
9:559 phút, 55 giâyversions to the two models that we register the first one is the actual post model so actually there is no
10:0310 phút, 3 giâyinformation here about which model is but you can click on the run here and it takes you to this run and you can see here that is the actual model you
10:1210 phút, 12 giâycan retrieve the metrics parameters and all the information so that means that you have model lineage
10:1910 phút, 19 giâyright so you can link this model version with which experiment run was used to train this model you can also add tags
10:2810 phút, 28 giâyhere and a description for this specific version so i'm gonna include a tag with the model
10:3710 phút, 37 giâyand this is xgboost okay so here is the actual boost and next let's also take a look at the
10:4610 phút, 46 giâysecond model that was registered so here we are if i click here on the run i can see the details of this model in this
10:5410 phút, 54 giâycase this is the gradient boosting regressor this is let's go back here i'm gonna add attack
11:0211 phút, 2 giâyhere also model and in this case uh gdpt actually grain boosting regressor
11:1011 phút, 10 giâyi'm gonna call it like this giant boosting regressor okay so
11:1811 phút, 18 giâythis is it now what i wanted to show you we have to register these two models using the ui
Phân cảnh 6: Assigning registered model to different stages
11:2611 phút, 26 giâywe actually can assign these models now into different stages as i mentioned before what i'm
11:3311 phút, 33 giâygonna do is to move this i'll transition these two models to the staging so here basically it's asking me if i
11:4111 phút, 41 giâywant to archive the versions that were currently on the staging i don't have any model in on the staging so i'm going to just click on ok
11:4911 phút, 49 giâyand i'm going to do the same with model version 2. so what i'm doing here is like me as the data scientist working on this
11:5711 phút, 57 giâymodel i decided to register these two models into the ml flow model registry and i also decided to move both of these
12:0612 phút, 6 giâymodels to the staging sorry yes i need to transition back this to a station and yes disable the stick
12:1412 phút, 14 giâybecause otherwise we'll archive the other mode okay so let's go back and here we are so we have the two versions
12:2112 phút, 21 giâyand both of them are currently on staging so the next step will be that deployment engineer will take a look at
12:2812 phút, 28 giâythe registry will decide you know based on maybe the the metrics of the model and some details will decide which model
12:3612 phút, 36 giâyshould be promoted to a staging for that we need to go now to the golf now i'm going to show you how to use the
Phân cảnh 7: Demonstration with jupyter notebook
12:4412 phút, 44 giâyml client class first thing we need to do is to import the class
12:5112 phút, 51 giâythen instantiate the object is this one and we need to provide the track in uri so in this case i'm going to create a
13:0013 phútvariable so we can reuse it in the future i'm going to use the same sql database that
13:0713 phút, 7 giâywe were using so far so we get access to the models that we stored in the artifact and the artifacts models and
13:1413 phút, 14 giâymetadata now we can access this object it contains a bunch of methods for example you can interact with
13:2113 phút, 21 giâyexperiments you can interact with runs actually you can get around create the run search for runs and also for models
13:2913 phút, 29 giâyright like for example get a model that was that is already register or search for models
13:3613 phút, 36 giâythat are registered and so on so first of all let's check what are the experiments let's experiment so here you can see
13:4513 phút, 45 giâyonly two experiments which makes sense there is the default one and the experiment for new year's city taxi
13:5213 phút, 52 giâyexperiment we can also create a new experiment for example we need to provide here a name this is the
13:5913 phút, 59 giâysame thing that we did before in the email flow ui in this case we are using basically the python api so this will be
14:0614 phút, 6 giâymy cool experiment okay so it takes some time and then it is created and it returns the id of the
14:1414 phút, 14 giâyexperiment if we go back to ml flow and check the existing experiment let's refresh this and here you can see there
14:2214 phút, 22 giâyis a new experiment regarding runs you can in this case let's imagine that we are trying to
14:2914 phút, 29 giâyunderstand for a given experiment what are the best models or the best runs so for that we can use the search
14:3814 phút, 38 giâyruns method and this will return a list of runs so i'm gonna save it in a variable
14:4514 phút, 45 giâythe first parameter i think that is the experiment id and i'm gonna search for the experiment with id1 which is
14:5314 phút, 53 giâythe yes the new york city taxi experiment we need to provide a filter query filter string which in this case i
15:0015 phútwill let empty and around pu type so in this case we need to indicate if we want to keep only the active runs i want to
15:0915 phút, 9 giâyinclude the deleted ones so in this case this is an enum type so i'm going to import this item
15:1715 phút, 17 giâyso from email entities import view type and let's only keep the active runs and max
15:2615 phút, 26 giâyresults is the next parameter i'm gonna pass five i want to see only five rounds that apply to this
15:3415 phút, 34 giâysearch and finally the order criteria this is a list because you can include multiple criterias and you need to pass
15:4315 phút, 43 giâyin a string so i'm going to sort them by root mean square error so this is root mean square level ascending okay because
15:5015 phút, 50 giâyi want the top five considering this so now we can see this object is a list of friends we can actually print this in a
16:0016 phútnicer way for an influence print let's bring just the right id
16:0916 phút, 9 giâyrun build i think there is info run id and yes what was the metric right that
16:1716 phút, 17 giâywould be a square error and this should be one dot data dot matrix
16:2516 phút, 25 giâythis is a map okay squares and i'm going to show only four decimal points
16:3216 phút, 32 giâyand here we can see this is the id of the run with the lowest redness square rule and if we go back to the ml flow we
16:3916 phút, 39 giâycan see here that basically this is the redmi square error of the xc boost model and if we click here we can
16:4716 phút, 47 giâycompare this number this id with this one so yes they are exactly the same one because i'm just interacting with the
16:5516 phút, 55 giâyerror flow server through python but i'm basically accessing the same data and you can do the same here right you can
17:0217 phút, 2 giâyput matrix root mean square error lower than 0.7 and search here
17:0917 phút, 9 giâyso there is no metric in 0.8 okay i mean you can it is already sorted by
17:1717 phút, 17 giâyrodman square rule our case is lower than so matrix that will be square level lower than 6.8
17:2717 phút, 27 giâyhere and then you get the results so you can do the same here you can say lower than 6.8
17:3517 phút, 35 giâyand run it okay was not possible let's check
17:4117 phút, 41 giâywhat happened to order by okay because this is order sorry so this is the
17:5017 phút, 50 giâysorting so this doesn't make sense in this case i will go back to ascending here and then we need to put the filters
17:5917 phút, 59 giâyhere lower than 6.8 in this case it runs and we get the two models which have
18:0618 phút, 6 giâylower bloodline squares okay so yes using this code you basically can inspect the runs from given experiment
18:1418 phút, 14 giâyin this case the experiment with id1 and get access to certain runs maybe you can use you know the tax also here to
18:2218 phút, 22 giâyfilter a subset of experiment runs and the next step will be to promote some of these models to the model registry for
18:3118 phút, 31 giâythat you don't need to use actually the client in this case so let's import ml flow you need to set also here the tracking
18:3918 phút, 39 giâyserver because otherwise you would try to look for the models in the local folder and the ud is the same one and will flow
18:4718 phút, 47 giâytracking yuri okay so and now we can use this method register model you need
18:5418 phút, 54 giâyto pass the model duty and the name of them all that's
19:0219 phút, 2 giâymaybe because these two top two models were already registered but i'm gonna change this filter so now we have more
19:1119 phút, 11 giâymodels and i'm going to restart this one so this would be the model uris it will be
19:1919 phút, 19 giâyput in a variable to make it more clear so model beauty and you need to pass remember runs this
19:2619 phút, 26 giâyis one way to access the and here the run id and the artifact path which is a model
19:3519 phút, 35 giâyand the run id is this one and the name is the name of the model that we already created this
19:4219 phút, 42 giâymodel that is registered and let's go back here so if we go to models is this near cd taxi regressor
19:5119 phút, 51 giâyand this should be it yes so in this case it fails because the model
19:5819 phút, 58 giâyalready existed if the mall if i'm registering all with the given name does not exist it will be created automatically but it already existed in
20:0620 phút, 6 giâythis case we cannot upload this model yet okay this is also wrong
20:1420 phút, 14 giâyokay it worked so the problem was i forgot to add the f here now the model yuri makes sense let's print it here so
20:2220 phút, 22 giâyyou can see it's around keyboard and the run id and the name of the folder okay so we register a new version of the
20:2920 phút, 29 giâymodel and if we come here we can see there is a version four we click on the model so there is version one two
20:3720 phút, 37 giâyfour images on test before so the version number three doesn't exist anymore because i deleted it
20:4520 phút, 45 giâyand the next thing that we can do now is to this is basically how you can register a
20:5220 phút, 52 giâynew version of the model and create a new version now i wanted to show you how to transition a model from one stage to
21:0021 phútanother so first we will check with this client the list of registered models
21:0821 phút, 8 giâyso here we can see is only one model and there are a few versions and so get
21:1721 phút, 17 giâylatest versions for this experiment the name of the model so model name
21:2521 phút, 25 giâywhen i put it here in the value in the name is the new city taxi
21:3221 phút, 32 giâyregulator and this will return all the versions that we just uploaded and registered into registry i'm gonna list
21:4021 phút, 40 giâyit so this is the latest versions sure in these versions that print here
21:5121 phút, 51 giâythere so this contains a lot of information but maybe the stage current stage
21:5921 phút, 59 giâyversion stage and what else yeah that should be maybe this tax
22:0722 phút, 7 giâyand the version this is a version version
22:1722 phút, 17 giâyso we can see that there are three models one of them is in staging the second one is in production and the
22:2422 phút, 24 giâyfourth one yes we didn't assign any stage to this model so let's say that we want to transition this model to a station for example in that case we can
22:3422 phút, 34 giâyalso use the client so transition model version stage and so the name will be the name that will define it above
22:4322 phút, 43 giâyand i want to change the version of the version for i want to transition into stage staging and
22:5022 phút, 50 giâyarchive existing versions false goods so now for refresh demo flow
22:5922 phút, 59 giâyyou can see that the version 4 is in staging and there is also the version number one in station so two of them are
23:0623 phút, 6 giâyin the same stage so this is the kind of things you can do with the mlflow client as you can see
23:1423 phút, 14 giâyvery easy to register models to get you know the latest version of a given modern board transition and model and
23:2123 phút, 21 giâythe arrest history also allows you to annotate the model so for example the model description
23:2923 phút, 29 giâyso i think that is okay update model version you need to pass the name of the model following version 4
23:3723 phút, 37 giâyand perhaps i don't know automatically you can change the description with something like the model version and
23:4423 phút, 44 giâythen the past version was transitioned to and here this stage right we can put
23:5323 phút, 53 giâythis in variables some other version or stage or new stage
24:0124 phút, 1 giâywill be and then we just need to replace these values
24:1224 phút, 12 giâythis will be model version 2 i'm going to also add the date so for
24:1924 phút, 19 giâythis i'm just going to call daytime
24:2724 phút, 27 giâyexecute this the date is daytime
24:3424 phút, 34 giâytoday version is not defined
24:4224 phút, 42 giâyokay let's check now version 4 and yes here we can see that the there is a description associated
24:5024 phút, 50 giâywith this version number four says that the version number four was transitioned into staging on this date
24:5724 phút, 57 giâyokay so the last thing that i wanted to show you what's this yes so this is small version
25:0725 phút, 7 giâyand this is new stage and the last thing i wanted to show you is
25:1425 phút, 14 giâyto in this case we already have some models right that some of these are in the staging stage some of them are already in production
25:2325 phút, 23 giâyand let's say that now we want to decide if we want to promote some of these models that are in staging into the
25:3025 phút, 30 giâyproduction environment and maybe archive the model version 2 which is currently in production so for that we can come up with some
25:3925 phút, 39 giâycode i already prepared some code i'm gonna use it this is a code that i prepared i need to import pandas here
25:4825 phút, 48 giâyokay so this is the code that i prepared to read the data frame same way that we are doing so far to process the dataset using the vectorizer
25:5725 phút, 57 giâypreprocessor and here it is important to notice that we are not fitting the preprocessor again we're just transforming the data using the fitted
26:0626 phút, 6 giâypreprocessor and then this method basically given a stage and a test set and the name of the model so i'm gonna
26:1426 phút, 14 giâychange the order to make it more clear this is the name of the model the stage okay so for example we can ask i want
26:2326 phút, 23 giâythe version that is in production for the model near city taxi regress and then we need to pass test set and this
26:3026 phút, 30 giâywill load the model as a python function okay we can load it like this passing models the name of the model and the stage and then it's going to make a
26:3926 phút, 39 giâyprediction on the test set and finally it's going to return a dictionary with the rodman square error the same way that we were calculating it before it's
26:4826 phút, 48 giâysuper simple version and for this what i did also is to download the data for march of the agreement taxi trip data
26:5626 phút, 56 giâyset we were using january for training february for validation and now for tests so to decide which model we want
27:0427 phút, 4 giâyto promote to production i decided to download the month of march and let's execute this
27:1127 phút, 11 giâyso we need to do a few things here we will need to first read the data frame this we have this
27:1827 phút, 18 giâymethod here we need to pass the name of the file okay
27:2627 phút, 26 giâynow this is in the data folder also we'll need to load the preprocessor remember that this is currently on ml
27:3327 phút, 33 giâyflow so i'm going to just use the client here again using this method download artifacts and i'm going to pass a run id
27:4127 phút, 41 giâybecause we were using the whole time the same pre-processor so i'm going to just use the run id that i define it above here and for the second layer model
27:5027 phút, 50 giâybecause we are using the whole time the same preprocessor but you should make sure that you use the right pre-processor for your model to do that
27:5727 phút, 57 giâyyou need to recover the run id for each of these models so i downloaded the the preprocessor and now i'm gonna just load
28:0528 phút, 5 giâyit using pickle open i downloaded the preprocessor locally so it's here there is now a
28:1228 phút, 12 giâyfolder preprocessor which contained the dict vectorizer i'm going to just load it with pickle and then we can call
28:2028 phút, 20 giâythe pre-process method which take data frame which is the test data frame and the defect eraser
28:2728 phút, 27 giâyokay took 0.1 seconds and the next steps will be to test the models using the methods that i defined before but first
28:3528 phút, 35 giâyi need to define the target which is the column called duration y test right the target is df so i get
28:4528 phút, 45 giâythe values i'm applying the same preprocessing from the previous notebook that was created by alexa so
28:5328 phút, 53 giâyi'm just following the same logical steps and now i'm gonna make a call right to test the model and i'm gonna
29:0129 phút, 1 giâymeasure the time but that provided this metal test model and let's check first for the production
29:0829 phút, 8 giâyfirst the name we need to pass the name of the model which is more than name the stage will be production and then we pass x
29:1829 phút, 18 giâytest and white test okay see if we run this
29:2529 phút, 25 giâywe can see that this small that is in production chip 6.65 broadband square error and now
29:3229 phút, 32 giâylet's check the model that is in stage staging we do the same
29:3929 phút, 39 giâyand it's taking much more time right so actually it it doesn't improve the results so it's slower you can see here
29:4729 phút, 47 giâythat it's slower and the performance is actually higher so i will then move this model to production unless we know that
29:5529 phút, 55 giâythere is some maybe data drift going on and that we are required to update the model from time to time to cope with
30:0330 phút, 3 giâythis you know differences in the data so if this model was running for a long period of time maybe we can consider in any case
30:1030 phút, 10 giâydeploying this mode but you can see that is much slower and the performance is worst so in this case i wouldn't transition it but if we want to do it we
30:1930 phút, 19 giâycan do just client transition mode version stage and here we pass the name of the model model name and the version
30:2830 phút, 28 giâyof the staging was let's remember so this version four
30:3630 phút, 36 giâyand then we need to say then stage will be the new stage production
30:4230 phút, 42 giâyand archive the existing versions true i'm gonna just do it for the sake of completeness but again this is something
30:5030 phút, 50 giâythat actually doesn't make more sense but still considering different scenario in which
30:5730 phút, 57 giâythe new model that is in staging is performing better or similar and they also make a prediction a similar time
31:0531 phút, 5 giâythen maybe this is what we will do right just transition the model to production let's update this
31:1231 phút, 12 giâyand yes we can see now the model version 4 is in production version two it was the previous production once up archived
31:2031 phút, 20 giâyand the mobile version one is in a staging still something that you may notice is that this model says that moved to production right and and the
31:2931 phút, 29 giâydate i mean this is still true but we also should update the the small version for saying that the model now is
31:3831 phút, 38 giâytransitioned to production and this is just you know maybe some annotations that you can include in the model description just to make all these
31:4631 phút, 46 giâytransitions more transparent and if there is any problem with some model you can always understand you know where this model comes from because you can
31:5431 phút, 54 giâyalways come back to the run id here and retrieve the parameters so here you can see the model that is in production right now is the the random forest
32:0332 phút, 3 giâyregulator we already knew that this is uh not the best model but still deployed and you can see you know how to
32:1132 phút, 11 giâyreproduce this model the environment variables and everything okay so let's do a quick recap
Phân cảnh 8: Recap
32:1832 phút, 18 giâyso today we saw that we can easily register models that were saved or logged in the ml flow tracking server
32:2732 phút, 27 giâyinto the mod registry i showed you how to move these models transition them between the different stages i also
32:3432 phút, 34 giâyshowed you how to retrieve those models and apply them to new test data to compare their performance and add annotations to the
32:4232 phút, 42 giâydifferent versions of the model and to also create new models in the registry or delete them we were interacting with
32:4932 phút, 49 giâythis mrflow client class which is super useful to interact with the tracking server and the model registry remember
32:5732 phút, 57 giâyalways to pass the correct tracking yuri and the same applies when you are using just
33:0433 phút, 4 giâymfloat the api and you need to when you start for example login experiments you you you need to pass proper tracking
33:1333 phút, 13 giâynewly otherwise ml flow will assume that you are looking for models and and metadata that
33:1933 phút, 19 giâyis stored in a local folder but in this case for example i'm passing the sqlite database but i could also pass maybe the
33:2733 phút, 27 giâyurl of a remote server and regarding the more registry on how to do model management with demo flow in a nutshell
33:3533 phút, 35 giâythis is a centralized model store and i show you that there are a set of apis we explored the python api but there are
33:4433 phút, 44 giâyother ways to also access the registry like a java api you can also access it from the command line interface for
33:5133 phút, 51 giâynetwork flow and of course you have the ui and we also explore how to register models and transition them from the ui
33:5833 phút, 58 giâyand this allows you to collaboratively manage the full life cycle of an ml model so you were able to see how we
34:0534 phút, 5 giâytake a model that was related to some run within a given experiment and this model we promoted them maybe to the
34:1334 phút, 13 giâyregistry then we assign it some of them to the staging stage and then we transition those models to maybe
34:2134 phút, 21 giâyproduction and finally we decide to archive some of them so this is the full life cycle right of the model so it
34:2834 phút, 28 giâyprovides model lineage because as i show you you have control of all the information about how the model was
34:3534 phút, 35 giâybuilt when you look at the details of a model in the registry you have always the link to the model run you can see
34:4334 phút, 43 giâyfind there all the details you have automatic model versioning so you were also able to see that every time we we
34:5034 phút, 50 giâyregister a model or a new version the versioning was automatically incremented by one i also show you about the stage
34:5734 phút, 57 giâytransitions and annotation so this is it for today in the next video we are going to talk about how we use ml flow in
35:0535 phút, 5 giâypractice and some suggestions about how to deploy it and if you are working maybe in a tech company and you need to interact with more people you know what
35:1435 phút, 14 giâywill be a good setup to deploy this server in a remote fashion so yes see you later