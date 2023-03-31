function setup() {
    createCanvas(400, 400 )
    Game.addCommonBalloon()
}

function draw() {
    let randomColor = '#'+Math.floor(Math.random()*16777215).toString(16)
     background(randomColor)

    for (const balloon of Game.balloons) {
       balloon.display()
       balloon.move(Game.score)

       if (balloon.y < 20 && balloon.constructor.name != 'AngryBalloon') {
          noLoop()
          clearInterval(interval);
          Game.balloons.length = 0 
          let score = Game.score
          Game.score = ''
          background('black')

          textSize(64)
          fill('DarkRed')
          textAlign(CENTER, CENTER)
          text('YOU DIED', 200, 200)

          textSize(34)
          text('Score:' + score, 200, 260)
          
          textSize(24)
          fill('white')
          text('Tap to restart', 200, 330)
        } 
    }

    textSize(32)
    fill('black')
    text(Game.score, 20, 40)

    if (frameCount % 60 == 0) {
        Game.addCommonBalloon()
    }

    if (frameCount % 100 == 0) {
        Game.addSmallBalloon()
    }

    if (frameCount % 80 == 0) {
        Game.addAngryBalloon()
    }


}

function mousePressed() {
    if (!isLooping()) {
        loop()
        Game.score = 0; 
        interval = setInterval(() => {
            Game.sendStats()
        }, 5000);
    }
    Game.countOfClick += 1
    Game.checkIfBeBaloonBurst();
}

let interval = setInterval(() => {
    Game.sendStats()
}, 5000);

class Game {
    static balloons = [];
    static score = 0; 
    static countOfRandom = 0;
    static countOfYellow = 0;
    static countOfBlack = 0;
    static countOfClick = 0;

    static addCommonBalloon() {
        let randomColor = '#'+Math.floor(Math.random()*16777215).toString(16);
        let CommonBalloon = new commonBalloon(randomColor, 50);
        this.balloons.push(CommonBalloon);
    }

    static addSmallBalloon() {
        let smallBalloon = new SmallBalloon('yellow', 30)
        this.balloons.push(smallBalloon)
    }

    static addAngryBalloon() {
        let angryBalloon = new AngryBalloon('black', 40)
        this.balloons.push(angryBalloon) 
    }

    static checkIfBeBaloonBurst() {

    this.balloons.forEach((balloon, index) => {
        let distance = dist(balloon.x, balloon.y, mouseX, mouseY)
            if(distance <= balloon.size / 2) {
                balloon.burst(index);
            }
        })
    }

    static sendStats() {
        const statistics = {
            score: this.score,
            countOfRandom: this.countOfRandom,
            countOfYellow: this.countOfYellow,
            countOfBlack: this.countOfBlack
        };

        fetch('/stats', {
            method:'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(statistics)
        });
    }
}

class commonBalloon {
    constructor(color, size) {
        this.x = random(width)
        this.y = random(height-10, height+50)
        this.color = color
        this.size = size 
    }

    display() {
        fill(this.color)
        ellipse(this.x, this.y, this.size)
        line(this.x, this.y + this.size / 2, this.x, this.y+2*this.size)
    }

    move(score) {
        if (score < 100){
            this.y -= 1
        } else if (score > 100 && score < 200) {
            this.y -= 2.5
        } else {
            this.y -= 3.5
        }
        
        
    }

    burst(index) {
        Game.balloons.splice(index, 1)
        Game.score += 5
        Game.countOfRandom += 1
    }
}

class SmallBalloon extends commonBalloon {
    constructor(color, size) {
        super(color,size)
    }

    burst(index) {
        Game.balloons.splice(index, 1)
        Game.score += 0
        Game.countOfYellow += 1
    }
}

class AngryBalloon extends commonBalloon {
    constructor(color, size) {
        super(color, size)
    }

    burst(index) {
        Game.balloons.splice(index, 1);
        Game.score -= 10;
        Game.countOfBlack += 1;
    }
}