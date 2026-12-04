document.addEventListener("DOMContentLoaded", function() {


    const userNameInput = document.getElementById('user-input');
    const searchButton = document.getElementById('search-btn');
    const statsContainer = document.querySelector('.stats-container');
    const easyProgressCircle = document.querySelector('.easy-progress');
    const mediumProgressCircle = document.querySelector('.medium-progress');
    const hardProgressCircle = document.querySelector('.hard-progress');
    const easyLabel = document.getElementById('easy-label');
    const mediumLabel = document.getElementById('medium-label');
    const hardLabel = document.getElementById('hard-label');
    const cardStatsContainer = document.querySelector('.stats-cards');
    const errorMessage = document.getElementById("error-message");
    
    //return true or false based on a regex
    function validateUserName(username) {
        if (username.trim() === "") {
            alert("Username should not be empty");
            return false;
        }
        const regex = /^[a-zA-Z0-9_-]{1,15}$/;
        const isMatching = regex.test(username);
        if(!isMatching) {
            alert('Invalid Username');
        }
        return isMatching;
    }
    async function fetchUserDeatails(username) {
              
        try{
            searchButton.textContent = "Searching...";
            searchButton.disabled = true;
            errorMessage.style.display = "none";                    // clear old error
            statsContainer.style.setProperty("display", "none");    // hide old stats
            // const response = await fetch(url);
            const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
            const targetUrl = `https://leetcode.com/graphql/`;
            const myHeaders = new Headers();
            myHeaders.append("content-type", "application/json");
            const graphql = JSON.stringify({
                query: "\n    query userSessionProgress($username: String!) {\n  allQuestionsCount {\n    difficulty\n    count\n  }\n  matchedUser(username: $username) {\n    submitStats {\n      acSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n      totalSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n    }\n  }\n}\n    ",
                variables: { "username": `${username}` }
            });
            const requestOptions = {
                method: "POST",
                headers: myHeaders,
                body: graphql,      
            };
            const response = await fetch(proxyUrl+targetUrl, requestOptions);
            if(!response.ok) {
                throw new Error("Unable to fetch the User details");
            }
            const parsedData = await response.json();
            console.log("Logging data: ", parsedData);
            //added from cloude
            if (!parsedData.data || !parsedData.data.matchedUser) {
                throw new Error("User not found. Please check the username.");
            }
            displayUserData(parsedData);
            statsContainer.style.setProperty("display", "block");
        }
        catch(error) {
            // console.error(error);
            // statsContainer.innerHTML = `<p class="error-msg">${error.message}</p>`;
            // statsContainer.style.setProperty("display", "block"); // so the error is visible
            errorMessage.textContent = error.message;
            errorMessage.style.display = "block";
            // statsContainer stays hidden, and its contents are untouched

        }
        finally{
            searchButton.textContent = "Search";
            searchButton.disabled = false;
        }
    }  
    function updateProgress(solved, total, label, circle) {
        const progressDegree = (solved/total)*100;
        circle.style.setProperty("--progress-degree", `${progressDegree}%`);
        label.textContent = `${solved}/${total}`;
    } 
    function displayUserData(parsedData) {
        const totalQuestions = parsedData.data.allQuestionsCount[0].count;
        const totalEasyQuestions = parsedData.data.allQuestionsCount[1].count;
        const totalMediumQuestions = parsedData.data.allQuestionsCount[2].count;
        const totalHardQuestions = parsedData.data.allQuestionsCount[3].count;
        const solvedTotalQuestions = parsedData.data.matchedUser.submitStats.acSubmissionNum[0].count;
        const solvedTotalEasyQuestions = parsedData.data.matchedUser.submitStats.acSubmissionNum[1].count;
        const solvedTotalMediumQuestions = parsedData.data.matchedUser.submitStats.acSubmissionNum[2].count;
        const solvedTotalHardQuestions = parsedData.data.matchedUser.submitStats.acSubmissionNum[3].count;
        updateProgress(solvedTotalEasyQuestions, totalEasyQuestions, easyLabel, easyProgressCircle);
        updateProgress(solvedTotalMediumQuestions, totalMediumQuestions, mediumLabel, mediumProgressCircle);
        updateProgress(solvedTotalHardQuestions, totalHardQuestions, hardLabel, hardProgressCircle);

        const cardsData = [
            {label: "Overall Submissions", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[0].submissions}, 
            {label: "Overall easySubmissions", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[1].submissions}, 
            {label: "Overall hardSubmissions", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[3].submissions}, 
            {label: "Overall mediumSubmissions", value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[2].submissions} 

        ];
        // console.log("Cards data: ", cardsData);
        cardStatsContainer.innerHTML = cardsData.map(
            data => 
                    `<div class="card">
                        <h4>${data.label}</h4>
                        <p>${data.value}</p>
                    </div> `
        ).join("")
    }
    searchButton.addEventListener('click', function() {
        const username = userNameInput.value;
        console.log("loggin username: ", username);
        if (validateUserName(username)) {
            fetchUserDeatails(username)
        }
    });


     

})