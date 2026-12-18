import Plugin from "./plugin";
// jsPsychWebgazerValidate

export default class jsPsychWebgazerValidatePlugin extends Plugin
{
    roi = 200;
    time = 2000;
    show_results = true;
    constructor(roi: number, time: number, show_results: boolean)
    {
        super();
        this.roi = roi;
        this.time = time;
        this.show_results = show_results;
        this.id = "v_"+crypto.randomUUID().toString().replaceAll("-", "_");
    }

    static new()
    {
        return new jsPsychWebgazerValidatePlugin(200, 2000, true);
    }

    static newRenderer(): HTMLElement
    {
        let elem = document.createElement("canvas");
        elem.className = "w-100 h-100";
        elem.width = 800;
        elem.height = 450;
        elem.id = jsPsychWebgazerValidatePlugin.getStringName()+"_renderer";
        return elem;
    }

    static getStringName(): string
    {
        return "jsPsychWebgazerValidate";
    }

    newProperties(): HTMLElement
    {
        let inner =
        `<div class="mb-3">
            <label for="${jsPsychWebgazerValidatePlugin.getStringName()}_roi" class="form-label">ROI</label>
            <input type="number" class="form-control" id="${jsPsychWebgazerValidatePlugin.getStringName()}_roi" value="${this.roi}">
        </div>
        <div class="mb-3">
            <label for="${jsPsychWebgazerValidatePlugin.getStringName()}_time" class="form-label">Duration</label>
            <input type="number" class="form-control" id="${jsPsychWebgazerValidatePlugin.getStringName()}_time" value="${this.time}">
        </div>
        <div class="form-check">
            <input class="form-check-input" type="checkbox" value="" id="${jsPsychWebgazerValidatePlugin.getStringName()}_res_chk" ${this.show_results ? "checked" : ""}>
            <label class="form-check-label" for="${jsPsychWebgazerValidatePlugin.getStringName()}_res_chk">
                Show Validation Data
            </label>
        </div>`;
        let elem = document.createElement("div");
        elem.innerHTML = inner;
        return elem;
    }

    codegen(): string
    {
        return `const ${this.id} = {type: jsPsychWebgazerValidate, roi_radius: ${this.roi}, validation_duration: ${this.time}, show_validation_data: ${this.show_results}, data: {task: "validate"}};`;
    }

    render()
    {
        let rend = document.getElementById(jsPsychWebgazerValidatePlugin.getStringName()+"_renderer") as HTMLCanvasElement;
        if(!rend)
        {
            return;
        }
        let ctx = rend.getContext("2d");
        if(!ctx)
        {
            return;
        }

        let pts = [[10,10], [10,50], [10,90], [50,10], [50,50], [50,90], [90,10], [90,50], [90,90]];
        let dim_x = 800;
        let dim_y = 450;
        ctx.fillStyle = "white";
        ctx.clearRect(0, 0, dim_x, dim_y);
        ctx.fillStyle = "red";
        ctx.strokeStyle = "red"; 
        ctx.lineWidth = 5;
        pts.forEach((v, i) => {
            ctx.beginPath();
            ctx.arc(dim_x*(v[0]/100), dim_y*(v[1]/100), 5, 0, 2 * Math.PI);
            ctx.stroke();
        });
    }

    init()
    {
        let roi_input = document.getElementById(`${jsPsychWebgazerValidatePlugin.getStringName()}_roi`) as HTMLInputElement;
        if(!roi_input)
        {
            return;
        }
        roi_input.oninput = () => {
            this.roi = parseInt(roi_input.value) || 0;
            this.render();
        };

        let time_input = document.getElementById(`${jsPsychWebgazerValidatePlugin.getStringName()}_time`) as HTMLInputElement;
        if(!time_input)
        {
            return;
        }
        time_input.oninput = () => {
            this.time = parseInt(time_input.value) || 0;
        };

        let res_chk = document.getElementById(`${jsPsychWebgazerValidatePlugin.getStringName()}_res_chk`) as HTMLInputElement;
        if(!res_chk)
        {
            return;
        }
        res_chk.onchange = () => {
            this.show_results = res_chk.checked;
        };

        this.render();
    }
}