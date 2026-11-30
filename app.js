let passage = document.querySelector(".passage");
let desk_btn1 = document.querySelector(".Difficulty-desktop #easy-btn");
let desk_btn2 = document.querySelector(".Difficulty-desktop #med-btn");
let desk_btn3 = document.querySelector(".Difficulty-desktop #hard-btn");
let mob_default_btn=document.querySelector(".dropdown-btn-difficulty");
let dropdown_diff=document.querySelector(".Difficulty-mobile .dropdown-options");
let mob_btn1=document.querySelector(".dropdown-options #easy");
let mob_btn2=document.querySelector(".dropdown-options #medium");
let mob_btn3=document.querySelector(".dropdown-options #hard");
let desk_mode1=document.querySelector(".mode-desktop #timed-btn");
let desk_mode2=document.querySelector(".mode-desktop #passage-btn");
let timeid=document.querySelector(".Time #time");
let mob_default_btn_mode=document.querySelector(".dropdown-btn-mode");
let dropdown_mode=document.querySelector(".mode-mobile .dropdown-options ")
let mob_mode1=document.querySelector(".mode-mobile #timed");
let mob_mode2=document.querySelector(".mode-mobile #passage");
let input=document.querySelector("#typingInput");
let start=document.querySelector(".startbtn button");
let startbtn=document.querySelector(".startbtn");
let bestScore=document.querySelector(".bestScore #best-score");
let res =document.querySelector(".result");
let res_wpm=document.querySelector(".result-wpm #result-wpm");
let res_acc=document.querySelector(".result-accuracy #result-accuracy");
let res_characters=document.querySelector(".characters #result-characters");
let part1=document.querySelector(".stats-container-desktop");
let part2=document.querySelector(".start");
let hr=document.querySelector("#hr-line");
let quitBtn=document.querySelector("#quit");

let correct=0;
let incorrect=0;
let currIdx=0;

let currentDifficulty="easy";

let mode ="timed";
// Passages loaded from data.json, keyed by difficulty.
let passageData;
function load_json() {
    return fetch("data.json").then(response => response.json()).then(data => {

        passageData = data;
        difficultySet(currentDifficulty);
    })
}
// Each difficulty array in data.json has 10 passages.
function generateRandom() {
    return Math.floor(Math.random() * 10);
}

let testactive=false;



let temp_score=localStorage.getItem("wpm");
if(temp_score!=null){
    bestScore.textContent=`${temp_score}WPM`;
}

//changing the passage as per the difficulty
let currPassage;
function difficultySet(value) {
    passage.innerHTML = "";
    const rn = generateRandom();
    currPassage=passageData[value][rn].text;
    for(let i=0;i<currPassage.length;i++){
        let span=document.createElement("span");
        span.textContent=currPassage[i]
        passage.appendChild(span);
        if(i==0){
            span.classList.add("current");
        }

    }
    // A new passage must start at character 0. Otherwise the old caret
    // index points at the wrong letter and typing looks frozen.
    resetProgress();


}

// Highlight the desktop button that matches the current choice.
function markSelected(buttons, active) {
    buttons.forEach((btn) => btn.classList.remove("is-active"));
    active.classList.add("is-active");
}

// Keep the arrow icon; only the leading text node is the label.
function setButtonLabel(button, label) {
    if (button.firstChild) {
        button.firstChild.textContent = label;
    }
}

function selectDifficulty(value) {
    currentDifficulty = value;
    const label = value.charAt(0).toUpperCase() + value.slice(1);
    setButtonLabel(mob_default_btn, `${label} `);
    const deskBtn = value === "easy" ? desk_btn1 : value === "medium" ? desk_btn2 : desk_btn3;
    markSelected([desk_btn1, desk_btn2, desk_btn3], deskBtn);
    difficultySet(value);
    dropdown_diff.classList.remove("dropdown-show");
    // Clicking a control moves focus off the hidden input. Put it back
    // so the next key still reaches the test.
    if (testactive) {
        input.focus();
    }
}

//logic for desktop and tablet layout difficulty
function desktop_difficulty() {
    desk_btn1.addEventListener("click", function () {
        selectDifficulty("easy");
    });
    desk_btn2.addEventListener("click", function () {
        selectDifficulty("medium");
    });
    desk_btn3.addEventListener("click", function () {
        selectDifficulty("hard");
    });

}

//logic for mobile layout difficulty
function mobile_difficulty(){
    mob_default_btn.addEventListener("click", ()=>{
        // Toggle so a second click closes the menu.
        dropdown_diff.classList.toggle("dropdown-show");
       })
       mob_btn1.addEventListener("click",()=>{
         selectDifficulty("easy");
       });
       mob_btn2.addEventListener("click",()=>{
         selectDifficulty("medium");
       });
       mob_btn3.addEventListener("click",()=>{
         selectDifficulty("hard");
       });


}

//countdown timer for timed passage (60s)
let timeLeft=60;
const countTime60=function (){
    timeid.style.color="hsl(49, 85%, 70%)";
    timeLeft=60;
    const id=setInterval(()=>{
    if(timeLeft<=0){
        clearInterval(timer_id);
        timeid.textContent=`0:00`;
        timeid.style.color="hsl(354, 63%, 57%)";
        testactive=false;
        afterTyping();

    }else{
        timeLeft--;
        if(timeLeft<10)
        timeid.textContent=`0:0${timeLeft}`;
        else
        timeid.textContent=`0:${timeLeft}`;
    }
},1000);
return id;
}
// Count-up timer used by passage mode (no time limit).
let min=0;
let sec=0;
const countTime=function (){
    min=0;
    sec=0;
    timeid.style.color="hsl(49, 85%, 70%)";
    const id=setInterval(()=>{
    if(sec==60){
        min++;
        sec=0;
        timeid.textContent=`${String(min).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
        sec++;

           }
    else{

        timeid.textContent=`${String(min).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
        sec++;
    }
},1000);
return id;
}

let timer_id;

// Switch timed/passage. During a run, restart the clock and the caret
// so WPM is calculated against the timer that is actually showing.
function applyMode(nextMode) {
    mode = nextMode;
    const label = nextMode === "timed" ? "Timed(60s)" : "Passage";
    setButtonLabel(mob_default_btn_mode, label);
    markSelected(
        [desk_mode1, desk_mode2],
        nextMode === "timed" ? desk_mode1 : desk_mode2
    );
    dropdown_mode.classList.remove("dropdown-show");
    if (testactive) {
        resetProgress();
        startTimer();
        input.focus();
        return;
    }
    if (nextMode === "timed") {
        timeLeft = 60;
        timeid.textContent = "0:60";
    } else {
        min = 0;
        sec = 0;
        timeid.textContent = "00:00";
    }
    timeid.style.color = "hsl(0, 0%, 100%)";
}

function desk_mode(){
    desk_mode1.addEventListener("click",()=>{
        applyMode("timed");
    });
    desk_mode2.addEventListener("click",()=>{
        applyMode("passage");
    });


}
function mobile_mode(){
    mob_default_btn_mode.addEventListener("click",()=>{
        dropdown_mode.classList.toggle("dropdown-show");
    });
    mob_mode1.addEventListener("click",()=>{
        applyMode("timed");
    });


    mob_mode2.addEventListener("click",()=>{
        applyMode("passage");
    });
}

function startTimer(){
    clearInterval(timer_id);
    if(mode==="timed"){
        timer_id=countTime60();
    }
    else if(mode==="passage"){
        timer_id=countTime();
    }
}


let live_wpm=document.querySelector("#wpm");
let live_acc=document.querySelector("#accuracy");

// Clear the caret and the live scores without loading a new passage.
function resetProgress() {
    correct = 0;
    incorrect = 0;
    currIdx = 0;
    wpm = 0;
    accuracy = 100;
    live_wpm.textContent = "0";
    live_acc.textContent = "100%";
    input.value = "";
    const characters = passage.querySelectorAll("span");
    characters.forEach((span, i) => {
        span.classList.remove("correct", "wrong", "current");
        if (i === 0) span.classList.add("current");
    });
}

//function to start typing
function startTest() {
    // is-blurred is separate from .passage so the font size stays after start.
    passage.classList.remove("is-blurred");
    startbtn.classList.add("startRemove");
    testactive = true;
    quitBtn.hidden = false;
    input.focus();
    startTimer();
}

// Leave a run early. Does not save a score; returns to the start screen.
function quitTest() {
    Retry();
}

//logic for typing
function typing(event){

     if (!testactive) return;
    let characters = passage.querySelectorAll("span");
    if (event.key === "Backspace") {
        if (currIdx > 0) {
            characters[currIdx]?.classList.remove("current");
            currIdx--;
            characters[currIdx].classList.add("current");
            if (characters[currIdx].classList.contains("correct")) {
                correct--;
            }
            characters[currIdx].classList.remove("correct");
            characters[currIdx].classList.remove("wrong");
        }
        return;
    }
    if (event.key.length > 1) return;
    if (currIdx >= currPassage.length) return;
    if (event.key === currPassage.charAt(currIdx)) {
        characters[currIdx].classList.remove("current");
        characters[currIdx].classList.add("correct");
        correct++;
        currIdx++;
        if (currIdx < currPassage.length) {
            characters[currIdx].classList.add("current");
        }
    } else {
        characters[currIdx].classList.remove("current");
        characters[currIdx].classList.add("wrong");
        currIdx++;
        if (currIdx < currPassage.length) {
            characters[currIdx].classList.add("current");
        }
        incorrect++;
    }
    wpm_handler();
    live_wpm.textContent = Math.round(wpm);
    accuracy_handler();
    live_acc.textContent = `${accuracy}%`;
    // end test when last character is typed
    if (currIdx === currPassage.length) {
        clearInterval(timer_id);
        testactive = false;
        afterTyping();
    }
   }

let wpm=0;
let accuracy=0;
let retry=document.querySelector("#retry");

function accuracy_handler(){
    if(correct+incorrect===0){
        accuracy=0;
    }else{
        accuracy=Math.round((correct/(correct+incorrect))*100);
    }

}

function wpm_handler(){
    //handling wpm
    if(mode=="timed"){
        if(timeid.textContent==='0:00'){
            wpm=Math.round(correct/5);
        }else{
            let minelasped=( 60-parseInt(timeid.textContent.slice(2)))/60;

            wpm=Math.round((correct/5)/minelasped);

        }

    }
    else if(mode==="passage"){
        let min=0;
        const minsec=timeid.textContent.split(":");
        min=parseInt(minsec[0])+(parseInt(minsec[1])/60);
        wpm=correct/5;
        if(min!=0)
        wpm=Math.round(wpm/min);
    }
}
//logic after typing is done
function afterTyping(){
    quitBtn.hidden = true;

    //handling accuracy
    accuracy_handler();

     //handling wpm
    wpm_handler();

    if(localStorage.getItem("wpm")==null){
        localStorage.setItem("wpm",wpm);
        bestScore.textContent=`${wpm}WPM`;
        Baseline();
    }
    else{
         let temp_wpm=parseInt(localStorage.getItem("wpm"));
         if(temp_wpm<wpm){
        localStorage.setItem("wpm",wpm);
        bestScore.textContent=`${wpm}WPM`;

        HighScoreSmash();
    }else{
        result();
    }
    }

}
function Retry(){
 clearInterval(timer_id);
    bottomImg.innerHTML = "";
    passage.classList.add("is-blurred");
    correct = 0;
    incorrect = 0;
    currIdx = 0;
    testactive = false;
    quitBtn.hidden = true;
    difficultySet(currentDifficulty);
    part1.classList.remove("forall");
    part2.classList.remove("forall");
    hr.classList.remove("forall");
    res.classList.remove("result-show");
    startbtn.classList.remove("startRemove");
    live_wpm.textContent = "0";
    live_acc.textContent = "100%";
    if (mode === "timed") {
        timeLeft = 60;
        timeid.textContent = "0:60";
    } else {
        min = 0;
        sec = 0;
        timeid.textContent = "00:00";
    }
    timeid.style.color = "hsl(0, 0%, 100%)";
}

// Keys are listened for on document, not the hidden input. A click on
// Easy / Medium / Hard / mode would otherwise move focus and stop typing.
function onKeyDown(event) {
    if (!testactive) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Escape") {
        event.preventDefault();
        quitTest();
        return;
    }
    // Let real controls keep Space / Enter. Letters still type once focus
    // is back on the input, which selectDifficulty and applyMode restore.
    if (event.target.closest("button, a, textarea, select")) return;
    if (event.key === "Backspace" || event.key.length === 1) {
        event.preventDefault();
    }
    typing(event);
}

function init() {
    // Load data and bind each control once. Binding again on resize used to
    // stack click handlers and rebuild the passage in the middle of a test.
    load_json().then(() => {
        desktop_difficulty();
        mobile_difficulty();
        desk_mode();
        mobile_mode();
        markSelected([desk_btn1, desk_btn2, desk_btn3], desk_btn1);
        markSelected([desk_mode1, desk_mode2], desk_mode1);
    });

    // personal best on refresh
    let temp_score = localStorage.getItem("wpm");
    if (temp_score != null) {
        bestScore.textContent = `${temp_score}WPM`;
    }

    start.addEventListener("click", startTest);
    // Clicking the blurred text is the second way to start, matching the hint.
    passage.addEventListener("click", () => {
        if (!testactive) startTest();
        else input.focus();
    });
    document.addEventListener("keydown", onKeyDown);
    quitBtn.addEventListener("click", quitTest);
    retry.addEventListener("click", Retry);
}

let res_img=document.querySelector("#result-img");
//logic for result window
function result(){
    res_wpm.textContent=wpm;
    res_acc.textContent=accuracy;
    let res_char=`<span style="color: green;">${correct}</span>/<span style="color: red;">${incorrect}</span>`;
    res_characters.innerHTML=res_char;
    res_img.src="./assets/images/icon-completed.svg";
    part1.classList.add("forall");
    part2.classList.add("forall");
    hr.classList.add("forall");
    res.classList.add("result-show");
    res_msg_bold.textContent="Test Complete!";
    res_msg.textContent="Solid run. Keep pushing to beat your high score."
}

let bottomImg=document.querySelector(".bottom-img");
let res_msg_bold=document.querySelector("#result-msg-bold");
let res_msg=document.querySelector("#result-msg");

function HighScoreSmash(){
     res_wpm.textContent=wpm;
    res_acc.textContent=accuracy;
     let res_char=`<span style="color: green;">${correct}</span>/<span style="color: red;">${incorrect}</span>`;
    res_characters.innerHTML=res_char;
    res_img.src="./assets/images/icon-new-pb.svg";
     part1.classList.add("forall");
    part2.classList.add("forall");
    hr.classList.add("forall");
    res.classList.add("result-show");
    let bottom_img=document.createElement('img');
    bottom_img.src="./assets/images/pattern-confetti.svg";
    bottomImg.append(bottom_img);
    res_msg_bold.textContent="High Score Smashed!";
    res_msg.textContent="You're getting faster. That was incredible typing.";

}
function Baseline(){
     res_wpm.textContent=wpm;
    res_acc.textContent=accuracy;
     let res_char=`<span style="color: green;">${correct}</span>/<span style="color: red;">${incorrect}</span>`;
     res_characters.innerHTML=res_char;
     part1.classList.add("forall");
    part2.classList.add("forall");
    hr.classList.add("forall");
    res.classList.add("result-show");
    res_msg_bold.textContent="Baseline Established!";
    res_msg.textContent="You've set the bar.Now the real challenge begins-time to beat it."
}

init();
