Phân cảnh 1: Introduction
0:000 giâyOkay, welcome to the third video. In this video, we will show you how to add hyperparameter tuning into the notebook.
0:088 giâyIn the previous section, I show you how to add some basic login into your notebook. But in this case, I wanted to show you an example that is a bit more
0:1616 giâycomplicated and also I will show you how to explore the results of the hyperparameter search using the MLflow UI. Finally we will discuss you know
0:2525 giâywhat is the best model based on the results that we got. Towards the end I will also show you auto login which is a
0:3333 giâyvery interesting feature from MLflow which will enable to do some login but with using much lesser number of lines
0:4141 giâyof code. Let's get started. So here we have the examples I showed you in the previous section. Here you can see that
Phân cảnh 2: Recap of MLflow example on the previous video
0:4848 giâywe had this lasso model and we were just play with the hyperparameter alpha.
0:5454 giâyActually I can try you know running another experiment run with a different value for alpha. Right? If we go to the
1:021 phút, 2 giâyMLflow UI we will see that you know this new run appears here. And of course we can compare these two runs. In this
1:101 phút, 10 giâycase, we have different visualizations that we can use to compare these two runs. But on using only, you know, two
Phân cảnh 3: Adding hyperparameter tuning into notebook using hyperopt
1:171 phút, 17 giâyruns, two runs is not very useful, right? We cannot say much about this this model. So instead, I wanted to show
1:251 phút, 25 giâyyou an example using another model which is XI boost. We'll try to optimize the hyperparameters of this model using
1:331 phút, 33 giâyhyper opt and then we will log all this information into MLflow. So for this I have prepared some code here. Let me just copy this.
1:441 phút, 44 giâyOkay, this is import and let me explain what we are doing here. So of course we
1:511 phút, 51 giâyare importing XG boost first and then we will importing some methods from hyperopt. So this is the method that we
2:002 phútwill use to minimize the object function. Right? So basically hyper opt is a library that uses some bashian
2:072 phút, 7 giâymethods to try to find the best set of hyperparameters. In terms of hyper ops your model will be just a function that
2:152 phút, 15 giâytakes in some parameters and then it outputs some value right and this method f min basically will try to minimize
2:242 phút, 24 giâythat output. For that we need to pass also a set of values that the library will use to try to find the minimum
2:312 phút, 31 giâyoutput. The algorithm that is used to control this logic is basically called
2:382 phút, 38 giâyTPE. Then HP is basically a library that contains a bunch of different methods to
2:452 phút, 45 giâydefine the search space. So what are the ranges for each hyperparameter that we will use. This status okay is basically
2:522 phút, 52 giâya signal that we will send at the end of each run to tell hyperop that the objective function has run successfully.
3:013 phút, 1 giâyAnd then this trials object will keep track of the information from each run.
3:053 phút, 5 giâyThis method is also we will use it to define a range of type integer. The
3:123 phút, 12 giâyfirst thing that we need to define is the objected function. Let me just take this out.
Phân cảnh 4: Defining objective function
3:213 phút, 21 giâyIn this case you can see that I just started this object function by reading these parameters. Right? These are the
3:283 phút, 28 giâyset of parameters hyperparameters of X boost for this specific run. These parameters will be locked to MLflow but
3:363 phút, 36 giâywe also pass the parameters to the X boost model to generate this booster object. We are training X boost using
3:443 phút, 44 giâythese parameters on the training data. I will use the validation set to control this the optimization algorithm from X
3:533 phút, 53 giâyboost. Extra boost will try to minimize the error on this validation set. We will set a maximum of 1,00 iterations of
4:014 phút, 1 giâythe booster. If there are 50 or more iterations without an improvement on the validation error, then the optimization
4:094 phút, 9 giâyof Xubus will stop. Once the model is trained, we will make a predictions on the validation set just to calculate the
4:174 phút, 17 giâytarget for the validation set. And here we will calculate the root mean square error also on the validation set which
4:244 phút, 24 giâyis basically what we will log at the end of the run. And then we just return the loss. So hyperop is able to optimize
4:324 phút, 32 giâythis metric and the status okay which I mentioned before that is just a signal for hyperup to know that the
4:404 phút, 40 giâyoptimization was successful. Here we need to define next the search space.
Phân cảnh 5: Defining search space
4:454 phút, 45 giâyWhen we say search space, we mean the ranges in which I want hyper op to explore the hyperparameters. For
4:524 phút, 52 giâyexample, this is one of the hyperparameters of x boost that is called max depth and it controls the depth of the trees. H. So for this we
5:015 phút, 1 giâyare sampling using this method Q uniform from four to 100 levels. This is the the
5:095 phút, 9 giâyranges in which we want to explore these parameters. But this method it returns an real number. So like a float and and
5:185 phút, 18 giâywe want to convert this into an int because the this parameter is actually an integer. Then we will define the
5:255 phút, 25 giâylearning rate using a log uniform space from minus3 to zero. In this case I think that is useful to check the
5:335 phút, 33 giâydocumentation from hyperopt hyper opt space define a space. So this one
5:415 phút, 41 giâybecause it's very complete and and it will allow you to understand you know what uh we are trying to do. So before I
5:485 phút, 48 giâyshow you Q uniform which takes a low hike and Q and basically it returns a value that is like the rounding of
5:565 phút, 56 giâysampling using a uniform distribution between low and high and dividing this by Q and then it multiplies this by Q to get the final result. In the case of a
6:056 phút, 5 giâylog uniform, it's basically drawing values that follow this distribution.
6:106 phút, 10 giâyThe exponential of the uniform distribution between low and high. So here you can put the limit. But in in
6:176 phút, 17 giâypractical terms, it means that the variable will be constrained to this interval explanation of of low and exponation of high. So coming back to
6:266 phút, 26 giâythis example if we define log uniform minus 3 0 it means that the interval in which we will explore this value is
6:346 phút, 34 giâyexponential of minus3 and exponential of zero right so we are basically trying
6:396 phút, 39 giâyvalues which is around 0.01 0 1 and one right
6:486 phút, 48 giâyx three okay sorry minus three from 0.05
6:586 phút, 58 giâyokay so here yes the range will be basically from 0.05 05 to one. So we are
7:057 phút, 5 giâytrying some uh learning rates that are a bit high but at the beginning it makes sense with the exiboost to try some
7:137 phút, 13 giâyvalues that are a bit high and and later we can you know try with lower values and then the same with you know alpha
7:207 phút, 20 giâylambda mean child weight and so on. This is the object that we will use regression object because this is a
7:287 phút, 28 giâyregression problem right. And then once we define it here the objective function we define it the search space we just
7:367 phút, 36 giâyneed to pass all this information to the fmin method which will try to optimize this objected function by minimizing the
Phân cảnh 6: Passing information to fmin optimization method
7:457 phút, 45 giâyoutput. Then we pass the objective function the search space and then here this is the algorithm that we will use to run the optimization which I I
7:547 phút, 54 giâymentioned before TP and the number of iteration is set to 50. I think that this should be enough for now and we
8:028 phút, 2 giâyneed to pass this objective trials because this is where all the information about the each run will be stored. So if I just run this. So I just
8:108 phút, 10 giâyimported the x boost and hyper opt. I defined object function. I defined the space and then I run the optimization.
8:198 phút, 19 giâyAnd again I have another error. Train is not defined. Okay. So yes the what's the problem here? So here you can see that
8:288 phút, 28 giâywe have train and valid. If you want to train the model using x boost you need to pass specific data type here for the
8:368 phút, 36 giâytraining data set. Let's create it now here. So train will be XG boost d matrix and we need to pass the data.
8:468 phút, 46 giâyThe label will be Y train. Okay. And same thing for the validation data. H boost D matrix. This is X val I think.
8:598 phút, 59 giâyAnd the label will be contained in Y val. Okay, it worked. So now let's try
Phân cảnh 7: Running experiment
9:069 phút, 6 giâyit again. Okay. So now it's running. You can see here Xibus started optimizing
9:139 phút, 13 giâythe validation root mean square error started on 16 and after a few iteration we already have better results that the
9:219 phút, 21 giâyones we achieved with logistic regression. If we go to MLflow to the UI we will find here that there are new runs. Okay.
9:309 phút, 30 giâyNew York City department here taxi experiment. I'm going to sort this by time. So 35 second ago we started the
9:399 phút, 39 giâyexperiment and we are logging all this information. So this is the first run right basically here you can take a look
9:469 phút, 46 giâyat at the values that the optimization algorithm has selected for each of the hyperparameters. So for example for the
9:559 phút, 55 giâylearning rate right we gave a range between 0.05 05 and one and the value that was selected was 0.25 25 more or
10:0410 phút, 4 giâyless that in the case of the max depth 54 was selected and so on and then there is some tax here. Yes. So the model is
10:1210 phút, 12 giâyactually boost. Let's go back here to see uh so yes this is moving forward.
10:1910 phút, 19 giâyThis is still optimizing the first model. But if you wait more seconds or minutes, you will see that this model
10:2610 phút, 26 giâyfinally is is trained and then it will move on to the next combination of hyperparameters. So this is the
10:3310 phút, 33 giâyiteration one out of 50 and then we will come back in a while to see the results.
10:3910 phút, 39 giâyOkay. So instead of waiting until this finishes because it's going to take almost two hours right to finish actually we can explore here the results because I have already run this before.
Phân cảnh 8: Exploring experiment results
10:5110 phút, 51 giâySo first I'm going to filter the runs based on the name of the algorithm. So let's see here there is a tag this model
11:0011 phútX boost then tax model XG boost. If we search then here
11:0811 phút, 8 giâywe can see all the results we got with this tag XG boost. That's why it's important sometimes to add tags because
11:1511 phút, 15 giâyyou can easily filter the results that you are interested in. Then I'm going to select all of them and I'm going to
11:2311 phút, 23 giâycompare them. So yes, if you do that, the first visualization that you will see is this parallel coordinates plot
Phân cảnh 9: Comparing results with parallel coordinates plot
11:3211 phút, 32 giâywhich is a nice visualization when you have a lot of hyperparameters and you want to obser visualize them. I'm going
11:3911 phút, 39 giâyto add root mean square error here which is the metric we are trying to optimize.
11:4411 phút, 44 giâySo you can see that the hyperparameter optimization algorithm has tried many different values for each of the
11:5211 phút, 52 giâyhyperparameters. Depending on the on those values, we achieve different values in the error, right? Different errors. Root mean square error went from
12:0112 phút, 1 giây6.3 up to 6.68 which is in all these cases we get better than the baseline model.
12:0812 phút, 8 giâyBut still we may be interested in understanding which combination of parameters are achieving the best results. So for that you can use the
12:1712 phút, 17 giâyhighlighting tool. So here for example if you click on this edge on the right you can select the lower values of the
12:2612 phút, 26 giâymetric. You can easily spot that actually lower values of this metric mean child weight are correlated with lower values of root mean square error.
12:3612 phút, 36 giâyIn the case of max depth, it is not that clear, right? Because sometimes you can have six and sometimes you can have 80
12:4412 phút, 44 giâyand still you will have a low value for this metric. And then in the case of learning like it's also clear that we may want to continue exploring lower values of this of these hyperparameters.
12:5612 phút, 56 giâyYou can play with this also like trying to see what are the values that performs the worst. This case is difficult to say
13:0313 phút, 3 giâybasically bad combinations of parameters seems to be related to high values of root mean square error but there is no
13:1113 phút, 11 giâyclear rule here. Another plot that you can take a look is a scatter plot. So in the case of a scatter plot for example
Phân cảnh 10: Comparing results with scatter plot
13:1813 phút, 18 giâyhere I'm plotting the root mean square error on the x-axis versus the learning rate on the y-axis. And here you can see
13:2613 phút, 26 giâythat the hyperparameter optimization algorithm was trying many different values for the learning rate. There is
13:3313 phút, 33 giâyno clear pattern but it seems that for some reason this area right was explored more by the algorithm. You can see that
13:4113 phút, 41 giâyactually the the root mean square error was lower sometimes when when the learning rate was low. In the case of max dep I think that there is no clear
13:5013 phút, 50 giâypattern either. Actually in this case it's more confusing. I'm not sure if this is actually affecting that much the metric but if you see mean child weight
13:5913 phút, 59 giâythere is a clear pattern here right so in this case except by this point that maybe you know the problem is that the
14:0614 phút, 6 giâyother hyperparameters were not well configured it seems that lower values of these hyperparameters are correlated to
14:1414 phút, 14 giâylower values of the error metric root mean square error finally you have contour plot first of all let me just
Phân cảnh 11: Comparing results with contour plot
14:2214 phút, 22 giâyreverse the color because this is a an error metric. So we want to minimize it.
14:2714 phút, 27 giâyIn this case, you can explore multiple actually two hyperparameters at once.
14:3214 phút, 32 giâyRight? The scatter plot only allows you to visualize one of them. But in this case, you can see two of them. The the
14:3814 phút, 38 giâycontour of this maybe elevation that is represented with with different colors is basically the value of the error
14:4614 phút, 46 giâymetric. By looking at this plot, let me just select mean child white. So you can see this is the same information we saw
14:5514 phút, 55 giâybefore, right? It's just a confirmation, but it seems that lower values of mean child weight are typically correlated with lower values of the error metric.
15:0415 phút, 4 giâyBy looking at this visualization, you can also decide to explore further this area, right? So not not only lower
15:1215 phút, 12 giâyvalues of mean chai weight, but also lower values of the learning rate. There seems to be like here a nice area in
15:1915 phút, 19 giâywhich most of the models trained with these values are achieving very good performance.
15:2615 phút, 26 giâySo this is it for now. Let's see now what's next. Okay. So we should select
Phân cảnh 12: Selecting the best model
15:3315 phút, 33 giâythe best model based on this. Uh this is there is no rule for this. I think that it will depend on what you're looking
15:4115 phút, 41 giâyfor and actually you should look at other aspects right but in general what you can do in order to select the best
15:4815 phút, 48 giâyone is to come here right IRA filter exchus because I know that it's performing best and I can just sort the
15:5515 phút, 55 giâyresults by the metric right so if I do that I can see that this model achieve very good performance actually was the
16:0316 phút, 3 giâybest one and here I can I I get access to the parameters this is a set of parame parameters that you need to use to train this model and the value of the
16:1216 phút, 12 giâymetric. So we can decide maybe that this model is the best one but uh I will also suggest that you take a look at what is
16:1916 phút, 19 giâythe training time maybe also evaluate you know what is the size of this model because I don't know in this case it doesn't seems to be a big model the max
16:2716 phút, 27 giâydev is 17 but still it could be that sometimes the the models that have a lower value for the metric are actually
16:3516 phút, 35 giâyhuge model and maybe you want to go with another model that is maybe doesn't achieve the the lowest error but it has a lower complexity, right? And then it
16:4416 phút, 44 giâycan run faster and so on. But in this case, let's let's say that we will go with this one because I think that it's working well. I I want to show you one
16:5216 phút, 52 giâymore functionality from MLflow, the hyperparameter tuning process that we started. I I already show you the results. So I'm going to stop this for
17:0117 phút, 1 giâynow. Okay. And uh so let's say now that we want to train the model using the
Phân cảnh 13: Training a new model with obtained parameter
17:0917 phút, 9 giâyparameters that we obtained. I'm going to just copy and paste those parameters.
17:1317 phút, 13 giâyThis is a model, right? And I'm going to just copy and paste these ones here.
17:2017 phút, 20 giâyAnd let's also take the model from here.
17:2417 phút, 24 giâyThis is the training. Actually, we we just need this.
17:2917 phút, 29 giâySo here we we will train the model params dictionary. these values.
17:4217 phút, 42 giâyI think there is a more efficient way of doing this.
17:5117 phút, 51 giâyOkay.
17:5317 phút, 53 giâySo now we have the best parameters that we found using the hyper opt and then I'm going to train the model one more
18:0218 phút, 2 giâytime using these parameters. But I want to save the model and I want to log the training into MLflow. So one way would
18:1118 phút, 11 giâybe to just add here right the width statement and start the run. MLflow start run and then here I will need to
18:2018 phút, 20 giâyadd I don't know some tags like MLflow set tag and so on right like then the
18:2818 phút, 28 giâyparameters so log params and so on but there is another way of doing this and it it works only with
18:3818 phút, 38 giâycertain uh frameworks that you can you can explore actually here if you go to MLflow autoload log.
18:4818 phút, 48 giâySo auto login.
18:5018 phút, 50 giâySo if you are training a model using one of these frameworks namely cycle learn tensorflow and kas glue on x boost like
19:0019 phútstats models spark fasti and or pytorch then you can use the autolog functionality which basically will allow
19:0819 phút, 8 giâyyou to log a lot of information about your experiment.
19:1219 phút, 12 giâyYou may need to do to log extra stuff on your own, but still this basically will allow you to speed up the process. With
19:2019 phút, 20 giâyjust one line of code, you can log a lot of information. But let me just show you that
19:2719 phút, 27 giâyin order to enable autolog, you just need to do mflow boost in this case because I'm using x
19:3419 phút, 34 giâyboost and auto log. Okay, let's just run this.
19:3919 phút, 39 giâyOkay, you can see that the train has started. We already know that this model took 47 seconds to train. So we should make sure that it takes the same time.
19:4919 phút, 49 giâyAnd if we come here to the UI and sort this by time. So we can see there is a
19:5619 phút, 56 giâynew entry that was started 19 seconds before. And you can see that there are way more parameters. You know all this
20:0420 phút, 4 giâywas logged automatically by MLflow. So for example the number of early stopping rounds the learning rate and the
20:1320 phút, 13 giâymetrics. So here you can see the evolution of the validation root mean square across time and let's wait a bit more to see the rest of the matrix.
20:2720 phút, 27 giâySo this yes here you can see it didn't finish yet but soon it should finish. Let's wait a little bit more.
20:3720 phút, 37 giâyWe set the maximum of 1,00 iterations. So it should finish before 1,00.
20:4420 phút, 44 giâyIs there no early stop?
20:4720 phút, 47 giâyYes, there is stopping. But it seems that this is still minimizing.
20:5220 phút, 52 giâySo maybe it should stop before 1,00 or at 1,00.
21:0121 phút, 1 giâyOkay. Come on.
21:0621 phút, 6 giâyOkay, I guess that this is this login information here.
21:1121 phút, 11 giâyOkay, so the training has finished here after 2 minutes and 25 seconds. I assume
21:1921 phút, 19 giâyactually this is not only the training but also ML flow was logging information. So let me show you what's
Phân cảnh 14: Observing new model's results
21:2621 phút, 26 giâywhat we had here. Again we have hyperparameters of the model. Actually a more complete set of parameters were logged here. We have three different
21:3421 phút, 34 giâymetrics here, right? And then the the root bean square error for validation is the one I I show you before, but it also
21:4221 phút, 42 giâysaved the what what was the the best iteration for the model and when we stopped the optimization. And this is
21:4921 phút, 49 giâyalso interesting. It's saving some visualization about the feature importance of the model. It's not rendering very nicely. Doesn't matter.
21:5821 phút, 58 giâyYes, it saves information about the importance of the features and also here it's saving the model as an MLflow
22:0522 phút, 5 giâymodel. So what it means is basically that you have the model itself this model.hb
22:1222 phút, 12 giâyand also the here mlflow is keeping track of the dependencies. So if you want to launch this model to run it you will need to install these dependencies.
22:2122 phút, 21 giâyBasically mlflow is looking at the cond environment in order to keep track of the version of the libraries. It also saves the same information but as a cond
22:3022 phút, 30 giâyenvironment and you can see here the version of Python that I used to train the model and also you have peep and the libraries that we were running. Finally
22:3922 phút, 39 giâythis ML model file is something from ML flow and basically it tells you some relevant information to run this model
22:4722 phút, 47 giâyand you can run it as a Python function or as an Xi boost model. Uh so depending where you are trying to load this model
22:5522 phút, 55 giâyto make predictions you may want to use one of these two flavors right if you if you click here actually you can see
23:0223 phút, 2 giâyexamples from Mflow about how to load the model. This is the end of the third video. I hope you enjoy it. We briefly
23:1023 phút, 10 giâyshow you how to tune the hyperparameters of an X boost model using Hyperop and how to explore these results using ML
23:1823 phút, 18 giâyflow. And we also discussed briefly how to select the best model using MLflow and how to identify maybe some areas in
23:2623 phút, 26 giâythe hyperparameter space that can be further explored. In the next section, I'm going to show you how to log models
23:3423 phút, 34 giâywith MLflow, how to save them and and then how to retrieve those models to make predictions. In this section, I
23:4123 phút, 41 giâyshow you that auto log can be useful if you want to very quickly have a tracking of your experiments and it also saves
23:5023 phút, 50 giâyinformation like the model itself. But I will show you how to do this manually, right? using the MLflow SDK and also how
23:5723 phút, 57 giâyto control the behavior of how you want to the model to be saved and how you want it to be retrieved.