import Plugin from "./plugin";
// jsPsychEyetrackingVideoAOI

export default class jsPsychEyetrackingVideoAOIPlugin extends Plugin
{
    name = "";
    width = 1920;
    height = 1080;
    video_link = "https://videos.pexels.com/video-files/31725306/13517193_3840_2160_30fps.mp4";
    aois: number[][][] = [[]];
    currentAOIInd = 0;
    currentColor = "red";
    colors = ["red", "orange", "yellow", "green", "blue", "magenta"];
    simulate_error = false
    simul_ind = 0;
    avg_px_err = 80;
    constructor()
    {
        super();
        this.name = jsPsychEyetrackingVideoAOIPlugin.getStringName();
        this.id = "v_"+crypto.randomUUID().toString().replaceAll("-", "_");
    }

    static new()
    {
        return new jsPsychEyetrackingVideoAOIPlugin();
    }

    static newRenderer(): HTMLElement
    {
        let cont = document.createElement("div") as HTMLDivElement;
        cont.className = "position-relative";
        cont.style.width = "800px";
        cont.style.height = "450px";
        let elem = document.createElement("video") as HTMLVideoElement;
        elem.width = 800;
        elem.height = 450;
        elem.style = "top: 0; left: 0;"
        elem.className = "position-absolute";
        elem.src = "https://videos.pexels.com/video-files/31725306/13517193_3840_2160_30fps.mp4";
        elem.id = jsPsychEyetrackingVideoAOIPlugin.getStringName()+"_vid";
        elem.controls = false;
        let overlay = document.createElement("canvas") as HTMLCanvasElement;
        overlay.style = "top: 0; left: 0;"
        overlay.width = 800;
        overlay.height = 450;
        overlay.className = "position-absolute";
        overlay.id = jsPsychEyetrackingVideoAOIPlugin.getStringName()+"_overlay";
        cont.appendChild(elem);
        cont.appendChild(overlay);
        let wrapper = document.createElement("div");
        wrapper.style.width = "800px";
        let btn = document.createElement("button");
        btn.className = "btn btn-sm btn-secondary";
        btn.style.marginTop = "4px";
        btn.id = jsPsychEyetrackingVideoAOIPlugin.getStringName()+"_play";
        btn.textContent = "Play";
        let resetBtn = document.createElement("button");
        resetBtn.className = "btn btn-sm btn-secondary";
        resetBtn.style.marginTop = "4px";
        resetBtn.style.marginLeft = "4px";
        resetBtn.id = jsPsychEyetrackingVideoAOIPlugin.getStringName()+"_reset";
        resetBtn.textContent = "Set to 0";

        wrapper.append(cont, btn, resetBtn);
        return wrapper;
    }

    static getStringName(): string
    {
        return "jsPsychEyetrackingVideoAOI";
    }

    newProperties(): HTMLElement
    {
        let inner =
        `
        <div class="mb-3">
            <label for="${this.name}_video_link" class="form-label">Video link</label>
            <input type="text" class="form-control" id="${this.name}_video_link" placeholder="Video link" value="${this.video_link}">
        </div>
        <div class="mb-3">
            <label for="${this.name}_width" class="form-label">Width</label>
            <input type="number" min="0" class="form-control" id="${this.name}_width" value="${this.width}">
        </div>
        <div class="mb-3">
            <label for="${this.name}_height" class="form-label">Height</label>
            <input type="number" min="0" class="form-control" id="${this.name}_height" value="${this.height}">
        </div>
        <div class="form-check mb-3">
            <input class="form-check-input" type="checkbox" value="" id="${this.name}_sim_err_chk" ${this.simulate_error ? "checked" : ""}>
            <label class="form-check-label" for="${this.name}_sim_err_chk">
                Simulate Error
            </label>
        </div>
        <div class="mb-3">
            <label for="${this.name}_sim_aoi_ind" class="form-label">Simulated AOI Index</label>
            <input type="number" min="0" class="form-control" id="${this.name}_sim_aoi_ind" value="${this.simul_ind}">
        </div>
        `;
        let elem = document.createElement("div");
        elem.innerHTML = inner;
        return elem;
    }

    codegen(): string
    {
        const sx = this.width/800;
        const sy = this.height/450;
        const aois = this.aois.filter(a => a.length > 0).map(a => a.map(([x, y, t]) => [Math.round(x*sx), Math.round(y*sy), Math.round(t*1000)]));

        return `const ${this.id} = {
            type: jsPsychVideoKeyboardResponse,
            stimulus: [${JSON.stringify(this.video_link)}],
            choices: "NO_KEYS",
            trial_ends_after_video: true,
            width: ${this.width},
            height: ${this.height},
            autoplay: true,
            extensions: [{type: jsPsychExtensionWebgazer, params: {targets: ["#jspsych-video-keyboard-response-stimulus"]}}],
            data: {task: "video_aoi", aoi_samples: ${JSON.stringify(aois)}}
        };`;
    }

    clear(ctx: CanvasRenderingContext2D, dim_x: number, dim_y: number)
    {
        ctx.fillStyle = "white";
        ctx.clearRect(0, 0, dim_x, dim_y);
        ctx.lineWidth = 5;
    }

    drawPoint(ctx: CanvasRenderingContext2D, x: number, y:number)
    {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.stroke();
    }

    drawSq(ctx: CanvasRenderingContext2D, x: number, y:number, rad: number)
    {
        ctx.strokeRect(x-rad/2, y-rad/2, rad, rad);
    }

    drawLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number)
    {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineWidth = 10;
        ctx.lineCap = "square";  
        ctx.stroke();
    }

    lerp(a: number, b: number, at: number, bt: number, t: number)
    {
        if(at == bt) return a;
        let n = (t-at)/(bt-at);
        return a+((b-a)*n);
    }

    aoiAtTime(time: number, ctx: CanvasRenderingContext2D)
    {
        if (!this.aois[this.simul_ind] || this.aois[this.simul_ind].length == 0) return [0, 0];
        let ind = 0;
        for(;ind < this.aois[this.simul_ind].length;ind++)
        {
            if(this.aois[this.simul_ind][ind][2] > time)
            {
                break;
            }
            if(ind == this.aois[this.simul_ind].length-1)
            {
                return [this.aois[this.simul_ind][ind][0], this.aois[this.simul_ind][ind][1]];
            }
        }
        if(ind == 0)
        {
            return [0, 0];
        }
        let pt = this.aois[this.simul_ind][ind];
        let pt_bef = this.aois[this.simul_ind][ind-1];
        let fin = [this.lerp(pt_bef[0], pt[0], pt_bef[2], pt[2], time), this.lerp(pt_bef[1], pt[1], pt_bef[2], pt[2], time)];
        if(this.simulate_error)
        {
            let error_coeff = 800*this.avg_px_err/this.width;
            this.drawSq(ctx, fin[0], fin[1], error_coeff*2);
            fin[0] += (Math.random()-0.5)*2*error_coeff;
            fin[1] += (Math.random()-0.5)*2*error_coeff;
        }
        return fin;
    }

    render(ctx: CanvasRenderingContext2D, currentTime: number)
    {
        this.clear(ctx, 800, 450);
        for(let i = 0;i < this.aois.length;i++)
        {
            let col = this.colors[i%this.colors.length];
            ctx.fillStyle = col;
            ctx.strokeStyle = col; 
            ctx.strokeStyle = col;
            if(this.aois[i].length > 0) this.drawPoint(ctx, this.aois[i][0][0], this.aois[i][0][1]);
            for(let j = 1;j < this.aois[i].length;j++)
            {
                this.drawPoint(ctx, this.aois[i][j][0], this.aois[i][j][1]);
                this.drawLine(ctx, this.aois[i][j][0], this.aois[i][j][1], this.aois[i][j-1][0], this.aois[i][j-1][1]);
            }
        }

        ctx.fillStyle = "#800080";
        ctx.strokeStyle = "#800080"; 
        ctx.strokeStyle = "#800080";
        let pt = this.aoiAtTime(currentTime, ctx);
        this.drawPoint(ctx, pt[0], pt[1]);
    }

    init()
    {
        let link_input = document.getElementById(`${this.name}_video_link`) as HTMLInputElement;
        if(!link_input)
        {
            return;
        }
        link_input.oninput = () => {
            this.video_link = link_input.value;
            vid.src = this.video_link;
        };

        let width_input = document.getElementById(`${this.name}_width`) as HTMLInputElement;
        if(!width_input)
        {
            return;
        }
        width_input.oninput = () => {
            this.width = parseInt(width_input.value) || 1920;
        };

        let height_input = document.getElementById(`${this.name}_height`) as HTMLInputElement;
        if(!height_input)
        {
            return;
        }
        height_input.oninput = () => {
            this.height = parseInt(height_input.value) || 1080;
        };
        
        let sim_err_chk = document.getElementById(`${this.name}_sim_err_chk`) as HTMLInputElement;
        if(!sim_err_chk)
        {
            return;
        }
        sim_err_chk.onchange = () => {
            this.simulate_error = sim_err_chk.checked;
        };

        let sim_aoi_input = document.getElementById(`${this.name}_sim_aoi_ind`) as HTMLInputElement;
        if(!sim_aoi_input)
        {
            return;
        }
        sim_aoi_input.oninput = () => {
            this.simul_ind = parseInt(sim_aoi_input.value) || 0;
        };

        let renderer = document.getElementById(this.name+"_overlay") as HTMLCanvasElement;
        if(!renderer)
        {
            return;
        }
        let vid = document.getElementById(this.name+"_vid") as HTMLVideoElement;
        if(!vid)
        {
            return;
        }
        let drawnCtx = renderer.getContext("2d");
        if(!drawnCtx)
        {
            return;
        }
        vid.ontimeupdate = (e) => {
            this.render(drawnCtx, vid.currentTime);
        };

        let playBtn = document.getElementById(this.name + "_play") as HTMLButtonElement;
        if(!playBtn)
        {
            return;
        }
        playBtn.onclick = () => {
            if (vid.paused) vid.play();
            else vid.pause();
        };
        vid.onplay = () => { playBtn.textContent = "Pause"; };
        vid.onpause = () => { playBtn.textContent = "Play"; };

        let resetBtn = document.getElementById(this.name + "_reset") as HTMLButtonElement | null;
        if(!resetBtn)
        {
            return;
        }
        resetBtn.onclick = () => {
            vid.currentTime = 0;
        };

        renderer.onclick = (e) => {
            if(e.shiftKey)
            {
                this.aois.push([[e.offsetX, e.offsetY, vid.currentTime]]);
                this.currentAOIInd++;
                this.currentColor = this.colors[this.currentAOIInd%this.colors.length];
            }
            else
            {
                this.aois[this.currentAOIInd].push([e.offsetX, e.offsetY, vid.currentTime]);
            }
            for(let i = 0;i < this.aois.length;i++)
            {
                this.aois[i].sort((a, b) => {return a[2]-b[2];});
            }

            this.render(drawnCtx, vid.currentTime);
        };
        this.render(drawnCtx, vid.currentTime);
    }
}
