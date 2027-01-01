Phân cảnh 1: Introduction
0:000 giâyhello everyone this is our second module and we have an awesome instructor christian thank you alexa today we will
0:077 giâytalk about experiment tracking i will explain what experiment tracking is and show you one tool that we use currently
0:1515 giâyat all x is that is called ml flow i will show you how to install the tool how to use it uh yes let's start today
Phân cảnh 2: Presentation starts, concept introduction
0:2424 giâywe will mention these terms many times like ml experiments so here we are not talking about av testing we are talking
0:3232 giâyabout offline experiments you can think of that as the process of building an ml model when we say experiment run we mean
0:3939 giâyeach trial in an ml experiment so the ml experiment is actually the whole process that you a data scientist may start
0:4848 giâyplaying with some models and hyper parameters each of these trials it's an experiment run this is the way also in
0:5555 giâywhich ml flow models this problem then if we said around artifact we talk about any file it can be associated with that
1:031 phút, 3 giâyrun and also we will mention the experiment metadata which is you know all the information that is related to the experiment i will give some examples
1:111 phút, 11 giâylater but i wanted to mention this here to avoid confusion what's experiment tracking this is the first question right experiment tracking is the process
Phân cảnh 3: Experiment tracking
1:201 phút, 20 giâyof keeping track of all the relevant information from an ml experiment and here i included a list of examples i
1:281 phút, 28 giâywanted to emphasize that when i said relevant information it actually depends on the experiment if you're a data scientist or an ml
1:371 phút, 37 giâyengineer that is working on a model you may want to try different versions of the data what is the source of the data which processes you have performed on
1:461 phút, 46 giâythat data is some of the relevant information that should be included in this experiment if you instead are playing with the hyper parameters it
1:531 phút, 53 giâymakes sense that you list those parameters and the values that you're trying but in general you know it's difficult to define what is the set of
2:012 phút, 1 giâylet's say information entities that you want to include in your experiment so what we do in general is to include a lot of standard metrics like for example
2:092 phút, 9 giâythe source code the version the environment in which is experiment run and so on and then maybe you can customize this list but again it will
2:172 phút, 17 giâydepend on which experiment you're running why is experiment tracking so important here i listed three main reasons but
Phân cảnh 4: Why is experiment tracking so important?
2:262 phút, 26 giâyactually probably there are more of them in general we understand that experiment tracking is important because we are
2:322 phút, 32 giâydata scientists as any other scientist we want to work on experiments that are reproducible the second reasons would be
2:402 phút, 40 giâyorganizations it doesn't matter where you are working on or if you're working on a project that involves
2:472 phút, 47 giâycollaborating with other people it's important right to have some certain organizations so everybody knows where to find what this also could be the case
2:562 phút, 56 giâyif you are working alone right maybe this is just i don't know you're competing in a kaggle competition so it also makes sense to have certain level
3:043 phút, 4 giâyof organization because maybe in the future you will come back to your previous work and try to find things there right and the third one is
3:123 phút, 12 giâyoptimization of the ml model i will show you some examples about how ml flow organizes the data and how you can
3:203 phút, 20 giâyvisualize the results of your experiments and then you you will understand why you know this is useful for optimizing the model i know that you
3:283 phút, 28 giâymay be thinking that there are tools right to optimize your ml model like for example when you run an hyper parameter
3:353 phút, 35 giâyoptimization process on your model but still this kind of process are not fully automated right they may require certain
3:433 phút, 43 giâymanual work on top of the benefits that they offer so yes these are the three main reasons why experiment tracking is
3:503 phút, 50 giâysomething that you maybe want to take a look at here i wanted to show you an example of what's the more basic experiment
Phân cảnh 5: Tracking experiments in spreadsheets
3:593 phút, 59 giâytracking system you can think of maybe there are something that is more basic than this i'm not criticizing this actually this is
4:074 phút, 7 giâysomething that i do right but again we want to improve our tools we want to find something that is uh allows us to
4:154 phút, 15 giâymaybe make a more efficient use of our time some people maybe end up using bridge kit like this one to maybe keep
4:234 phút, 23 giâytrack of the changes in the model or data and here i listed a few problems with this approach it is error prone
4:304 phút, 30 giâytypically this is filled in manually right you run your model you see the results and then you copy and paste
4:384 phút, 38 giâythose results in this file so this can create some problems but even if you automate the process there is no standard format for example
4:464 phút, 46 giâyin this case we can see that there are a bunch of metrics like accuracy true positives four positives and then there
4:544 phút, 54 giâyis a column that it doesn't have any a name in which i assume there is some description of the models that were
5:005 phúttested the thing is if a new data scientist finds this file and want to continue the research or the
5:085 phút, 8 giâyexperimentation it will be a bit difficult right to understand what's being tested there is some description text and probably we can
5:165 phút, 16 giâycome up with something better but the thing is there is no standard way of understanding how the hyper parameters change what data was used for this and
5:245 phút, 24 giâythen the third reason is if we think in terms of visibility or collaboration especially if you are working on a tech company this is not
5:335 phút, 33 giâythe best tool right let's say that i'm a manager and in a company and i want to understand you know how the machine
5:405 phút, 40 giâylearning projects are improving over time i will need to ask everybody you know to share their spreadsheet and
5:485 phút, 48 giâytrying to understand make sense of them it's not the best idea and when it comes to collaboration if somebody else wants to check you know what you were doing
5:575 phút, 57 giâywith your model they will need to figure out what happened okay so this is an alternative right this is a tool that was created
Phân cảnh 6: MLFlow
6:046 phút, 4 giâyspecifically for that if you check the documentation of ml flow that i put the link in the bottom it says that it's an
6:126 phút, 12 giâyopen source platform for the machine learning life cycle when they say machine learning life cycle they refer to the whole process of building and
6:206 phút, 20 giâymaintaining a machine learning model we will focus on the subset of this process just to make it clear some people i know that
6:296 phút, 29 giâyconfused cml flow with other tools like qr flow that requires certain infra on top of the library to work i just want
6:376 phút, 37 giâyto emphasize that in the case of ml flow it's just a simple python package if you want to start using it you can just do
6:446 phút, 44 giâypip install i will show you how and that's it you you will have your local setup with ml flow uh running and of course if you want something more maybe
6:536 phút, 53 giâymaybe if you're thinking about collaborating with other people you can have your own server running ml flow but this is not a requirement at first at
7:017 phút, 1 giâyleast this python package contains four main modules the first one is tracking that of course is the one that is
7:097 phút, 9 giâyfocused and experiment tracking then you have ml flow models that is a special type of model and then
7:187 phút, 18 giâyyou have the model registry which we also covered which is useful to manage models in ml flow and finally you have
7:267 phút, 26 giâyml flow projects which is out of the scope for this part of the course but actually we won't cover it in the whole
7:347 phút, 34 giâycourse but yes i encourage you that if you are interested to take a look at the official email flow documentation and to
7:427 phút, 42 giâysee how this ml flow project work when it comes to tracking an experiment with ml flow first of all you need to
Phân cảnh 7: Tracking experiments with MLFlow
7:507 phút, 50 giâyunderstand that this module allows you to organize your experiments into runs so at the beginning of the presentation i mentioned
7:587 phút, 58 giâythat an ml run is each trial in a ml experiment this is how ml flow models
8:058 phút, 5 giâythis process one experiment is basically a bunch of ml runs that are associated because you know they are supposed to be
8:138 phút, 13 giâypart of the same i don't know experiment the same session or whatever name you can you want to put it
8:218 phút, 21 giâyand for each of these runs you can track each of these entities you can track parameters which includes hyper
8:298 phút, 29 giâyparameters of the model but also it includes any other parameter that you think that will that has an effect on the metric of the model for example the
8:388 phút, 38 giâypath to the training data set could be one parameter because if later you you change the data set then you just change that parameter and then it will be
8:478 phút, 47 giâyreflected in the experiment that you were playing with this data with different versions of the date also if you apply certain pre-processing to the
8:568 phút, 56 giâyinput data you can include this preprocessing as a parameter the second one is metrics it includes any
9:039 phút, 3 giâyevaluation metric that you can think of like accuracy f1 and so on the idea is that you can include metrics that were
9:129 phút, 12 giâycalculated in the training data set but you can also include you know metrics from from the validation or test set then you have metadata which again it
9:209 phút, 20 giâyincludes anything any information that is related to experiment like for example you have tax this will allow you
9:289 phút, 28 giâyin the future to search and filter your runs more easily for example you can create a tag that is the name of the
9:369 phút, 36 giâydeveloper or the type of algorithm that you are experimenting with and then later if you want to compare runs you
9:439 phút, 43 giâycan easily filter using these tags then you have artifacts that i mentioned at the beginning that can be any file let's
9:519 phút, 51 giâysay that you train your model and you perform some visualization of the data this will be considered an artifact if you think that it's important to keep
9:599 phút, 59 giâythis visualization for your run then you can just log the artifact and also i mean you can lock the data set as an
10:0610 phút, 6 giâyartifact but of course this doesn't scale very well because that means that maybe your data will be duplicated and
10:1410 phút, 14 giâyyou can think about maybe a better solution for that and finally you have models so you can lock your model as
10:2110 phút, 21 giâypart of the experiment in certain cases it will make sense to save the model but for example if you are running hyper
10:2810 phút, 28 giâyparameters unique maybe you don't care about the model right you just care about the performance of the model what is the set of parameters that achieve
10:3610 phút, 36 giâythe best performance so in that case maybe you don't block the model right and finally on top of this right that
10:4210 phút, 42 giâyyou need to define manually ml flow will automatically lock extra information about the run for example you have the
10:5110 phút, 51 giâysource code that means the name of the file that was used to run the this experiment the version of the code it
10:5810 phút, 58 giâybasically saves the git commit the start and end time and the name of the author now we can move to a quick demo about ml
Phân cảnh 8: MLFlow demo
11:0711 phút, 7 giâyflow okay so we are going to launch the ml flow ui once you install the metal flow you get
11:1511 phút, 15 giâyaccess to the ml flow cli so for example if you type mflow here you can see that you have the usage
11:2311 phút, 23 giâyinstructions you need to input mm flow and then depending on the top command that you use you can check different
11:3011 phút, 30 giâythings for example you can upload artifacts from from an ml flow run you can serve your models in assure on
11:3911 phút, 39 giâysagemaker you can deploy your models with custom targets like kirinitis you can run your models locally you can take a look at
11:4711 phút, 47 giâythese commands later we will show some of them during the course but now i'm going to focus on this on the ui by running this command you will run the ml
11:5611 phút, 56 giâyflow ui locally a different option would be to run the ml flow tracking server locally but for now let's just focus on
12:0412 phút, 4 giâythe on a quick demo with the ui so ml flow ui and here you can see that it's launching
12:1212 phút, 12 giâya g unicor server so if you open this url you have access to the experiments right
12:2112 phút, 21 giâyif you run that command you will see hopefully the ml flow ui so first of all
12:2812 phút, 28 giâyon the left you have this the list of experiments i have only one experiment that i just created but if you want you can create more i don't know
12:3612 phút, 36 giâymy second experiment and it asks you to provide an artifact location so this is
12:4312 phút, 43 giâythe location in which you will save all your artifacts uh like files maybe pickle files with your model or the data
12:5112 phút, 51 giâyand so on you have many options it could be a local folder or it could be even an s3 bucket for now i'm going to just let
12:5912 phút, 59 giâyit empty if i create this so then now i have two experiments experiment id 0 and experiment id1
13:0813 phút, 8 giâyand here on the right once you start generating experiment runs you will see the list of runs here
13:1613 phút, 16 giâyand you have a nice ui here to filter your runs maybe you you can decide which column to use and so on then there is
13:2413 phút, 24 giâyanother tab dedicated to the models if you click on it you will see this error so the problem is that to use the model
13:3213 phút, 32 giâya feature actually it is called model registry you need to run the ml flow with some backend here you have
13:4013 phút, 40 giâydifferent options for example you can use it with a postgres sql a database mysql sqlite and so on so we will
13:4813 phút, 48 giâyconfigure this later but for now yes if you see this error which is not very nice don't worry this is just because
13:5613 phút, 56 giâyyou are running the ui without any any backend so let's go back we just finished with this the first unit of
14:0314 phút, 3 giâythis course we explained some basic concepts about experiment tracking specifically about a
14:1014 phút, 10 giâytool that is ml flow we also saw how ml flow looked like and explore experiments and runs in the next video we will show
14:1914 phút, 19 giâyyou how to install them and flow into your system we will take the jupiter notebook from the previous session and
14:2714 phút, 27 giâywe will add experiment tracking with mlflow see you later.