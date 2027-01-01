Phân cảnh 1: Introduction
0:000 giâywelcome to the second video in this video we will show you how to install ml flow in your local system and i will
0:077 giâyquickly show you how to add a login to your jupyter notebook we will use the jupyter notebook alexa created for the
0:1414 giâyprevious section and then we will show you how to visualize this ml flow ui for this i have prepared requirements file
0:2222 giâyfor this section you only need to install these requirements which you can do with in my case i prefer to use honda environments this right because if you
0:3131 giâyrun people installed with these requirements they will be installed in your system and maybe this will mess up with your local configuration so instead
0:3838 giâyof that it's a good practice to create an environment so in my case i created this environment that is called experiment tracking amp and i'm using
Phân cảnh 2: Creating conda environment
0:4747 giâypython 3.9 and if you run this command you will get the environment up and running you will need to activate it so
0:5454 giâythat's what i'm gonna do once you activate the environment you
1:011 phút, 1 giâyjust need to run pip install finance r requirements txc and in my case all the packages were
Phân cảnh 3: Installing MLflow with pip
1:091 phút, 9 giâyalready installed so if you want to check it just do flip list and then you will see that all this you
1:161 phút, 16 giâyknow jupiter is installed you have also pandas should be here and of course ml flow
1:241 phút, 24 giâythat's all now if you run ml flow in your terminal you should be able to get access to the ml flow cli with the
1:331 phút, 33 giâycommands that i show you in the previous video let's launch the ml flow ui but for this i wanted to show you a different way of
Phân cảnh 4: Running MLflow
1:421 phút, 42 giâylaunching it this is the command you need to use instead before i show you that if you run mf low ui you will get access to the ui right but when we try
1:501 phút, 50 giâyto access the mobile stuff it failed right because it says that there was no back-end configure instead of that we will add this extra command which says
1:591 phút, 59 giâyback-end store yuri and we will pass this unit sqlite colon then there is three slashes ml flow db this basically
2:082 phút, 8 giâyis telling ml flow that we want to store all the artifacts and metadata in sqlite which is a backend one of the alternatives for the bracket store
2:172 phút, 17 giâylet's do it and now i'm gonna copy this and open it in a browser as you can see here in your case
2:262 phút, 26 giâyprobably you won't see this you will see an empty experiment in my case it is i've been running some experiment runs before it's
2:342 phút, 34 giâyusing the information from the sql database to render all the experiments that i have run in the past and also if you click hearing models i can access it
2:422 phút, 42 giâyand there is no error that we saw before okay now let's go to visual studio here i have opened ml ops zoomtap repository
2:522 phút, 52 giâyand in this folder c1 intro you will find alexa's notebook for the duration prediction i will just copy paste this
2:592 phút, 59 giâyhere and in the folder serial 3 training experiment tracking we'll just copy it here and we will
3:053 phút, 5 giâymodify this file i also downloaded the data for that issue strain this model this is just the green trip data for
3:133 phút, 13 giâyjanuary 2021 and february 2021 which is basically training and validation sets and then yes i think that that's all you
3:223 phút, 22 giâywill need to create this folder models because the model is being saved in this folder otherwise you will see an error so let's execute this first i'm going to
3:313 phút, 31 giâyselect the kernel this is a python environment that i created for this part of the course as you can see it's python
3:373 phút, 37 giây3.9 if we execute this yes we have the same version we'll import pandas picol seaborn
3:453 phút, 45 giâypsychic learn i will add one more with mlflow okay in order to include ml flow you just need to import the library next
Phân cảnh 5: Importing MLflow in jupyter notebook
3:543 phút, 54 giâyyou need to set the tracking uri so set tracking yuri so this is basically it's needed because we are running ml flow
4:034 phút, 3 giâywith the sqlite back end here is the name so this part
4:114 phút, 11 giâyset and tracking yuri and then mlflow you need to set also the experiment right if i put anything here right i
4:194 phút, 19 giâyknow my brand new experiment ml flow basically will check if this experiment exists and if it doesn't exist it will
4:284 phút, 28 giâycreate the experiment and then assign all the runs to that experiment if it already exists of course it's not
4:364 phút, 36 giâygoing to create it it's just going to append the runs to this existing experiment we already have an experiment here now so let's create one and i will
4:464 phút, 46 giâycall it just new york city taxi experiment if we run this you can see here that mlflow detected
4:544 phút, 54 giâythat this experiment doesn't exist basically created it furthermore here you can see it's attempting to save the artifacts in this
5:035 phút, 3 giâylocation assign the experiment id one let's go back to this ui and here we can
5:115 phút, 11 giâysee that there is a new experiment with id1 which is near ct taxi experiment let's go up to go back to visual studio
5:195 phút, 19 giâynow i'm just going to execute this so first load the data the pre-processing this creates the
5:265 phút, 26 giâythe visualization about the prediction and actual this is training validation set
Phân cảnh 6: Model training
5:345 phút, 34 giâyi'm just gonna run it you know without modifications and towards the end we will start adding the code the extra
5:405 phút, 40 giâycode so here okay alexa first train this linear regression model and achieve
5:475 phút, 47 giây7.75 root mean square error after that yes here we will save the model remember to create this folder called models
5:565 phút, 56 giâyfinally there is this lasso model which achieve a poor performance compared to linear regression and but still let's
6:046 phút, 4 giâytry to train it here we can see the results are worst there are many things we can do here one
Phân cảnh 7: Model training of different versions with MLflow
6:116 phút, 11 giâything is that we are training different versions of the model and we are modifying this file constantly right for
6:176 phút, 17 giâyexample here i it 0.01 but maybe next time i will try 0.1 and see what happened right and yes
6:266 phút, 26 giâyso the results is worst but the thing is i'm i'm not keeping track of the history first thing i wanted to show you is how to you know use email flow to do that a
6:346 phút, 34 giâysimple way of adding tracking to this is you can start with defining a new run
6:406 phút, 40 giâymr flow start run then everything inside this with statement will be associated
6:486 phút, 48 giâywith the current run here i'm gonna define maybe a parameter which is alpha because now i'm just playing with alpha
6:566 phút, 56 giâyright okay 0.01 and here i'm just going to pass off next what i'm going to do is to start logging information about this
7:037 phút, 3 giâyfront for example with demo flow set tag okay i can create tags and these stacks are going to be associated to to
7:127 phút, 12 giâyaccurate run and one example could be as i mentioned before the name of the developer right maybe this will be useful later if i'm
7:207 phút, 20 giâyworking in a big team or i want to find you know maybe some runs from a specific person i can filter later than run based on this stack then
7:297 phút, 29 giâyi'm gonna also pass yes here i want to log also the information about the data set then i'm gonna log param remember
7:377 phút, 37 giâythat param includes hyper parameters of the model but also any extra information that you consider considering relevant because they have an effect on the
7:457 phút, 45 giâymodel's performance to me it's really important to know which data was used for training and for validation in a
7:527 phút, 52 giâysuper simplified version of data versioning i'm gonna just pass the the path right so here is train data path
8:028 phút, 2 giâyright i already know that the month of february is the validation date right so here valid data
8:098 phút, 9 giâyagain i know this is not perfect we can do much better with this but at least it's something right at least we know that we were using this file and in the
8:188 phút, 18 giâyfuture if something you know we see that the metrics of the model are much worse or much better then we may realize that
8:258 phút, 25 giâythe problem is that we were using different data sets i'm going to also log the parameter alpha right here log param
8:338 phút, 33 giâyalpha and last but not least i would also like to keep track of the performance of the
8:428 phút, 42 giâyerror of the model right in this case we are using root mean square ml flow dot log metric and here rmca and rmca
8:528 phút, 52 giâyokay let's try to execute this oops
9:009 phútthere is a typo here i'm gonna run it once more okay so if we go to the ml flow ui here
9:089 phút, 8 giâyyou can see that you know there is a notification that there are new runs so we can click on refresh the first friend was failed right it
Phân cảnh 8: Viewing experiment results with MLflow UI
9:179 phút, 17 giâydidn't finish successfully let's say because of the typo i had but then we can check the second one i'm gonna delete this one
9:259 phút, 25 giâylet me maybe show this a bit here there are a bunch of information that was collected by mlflow
9:349 phút, 34 giâyso first you can see here the start time right how long ago it started and the duration it took 8.3 seconds to train
9:439 phút, 43 giâythem all we didn't provide a run name there is nothing here then there is the name of the user this is my user in the computer for the source code mr flow is
9:529 phút, 52 giâynot able to take the name of the jupiter notebook but there is a workaround i will put the link to this workaround later but for now it's just assuming
10:0010 phútthat you were using a file called ipad kernel launcher this is maybe something that can be improved in the future the
10:0710 phút, 7 giâyfor the library have the the list of models and the version of the code right again in this case because we are using
10:1410 phút, 14 giâyjupyter notebook it was enabled to detect the version of the code we didn't lock the model so here we don't see the models then finally we have the metric
10:2310 phút, 23 giâyright in this case it's root mean square error actually if you click here you will have access to the run details and
10:3010 phút, 30 giâyagain this is the same information you have the starting date the duration the files users and here a list of parameters right we use alpha 0.01 and
10:4010 phút, 40 giâythen we we have the training data path and validation data path we have the metric in this case it's not very interesting because it's just one number
10:4810 phút, 48 giâybut if you have a model that is trained on epochs you can lock the metric across time and then here you will have a nice plot of the
10:5610 phút, 56 giâylearning cure basically right how the metric was improving over time and then the attacks that i mentioned before
11:0311 phút, 3 giâyokay we just finished the second video we show you how to prepare the local environment to use ml flow i also show
11:1111 phút, 11 giâyyou how to install the ml flow client and how to configure a backend in order to get access to the mlpro model
11:1911 phút, 19 giâyregistry and finally i quickly show you how to add some basic login into an existing notebook and
11:2711 phút, 27 giâyhow ml flow renders this information in the ml flow ui in the next video we will show you an example that is a bit more
11:3511 phút, 35 giâycomplicated to basically run a hyper parameter tuning on your model and to log all this information into ml flow.