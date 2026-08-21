import Plugin from "./plugin";
// jsPsychWebgazerRecalibrate

export default class jsPsychWebgazerRecalibratePlugin extends Plugin
{
    threshold = 50;
    roi = 200;
    message = "Please recalibrate.";
    rcp = false;
    ctc = true;
    constructor(threshold: number, roi: number, message: string, rcp: boolean, ctc: boolean)
    {
        super();
        this.threshold = threshold;
        this.roi = roi;
        this.message = message;
        this.rcp = rcp;
        this.ctc = ctc;
        this.id = "v_"+crypto.randomUUID().toString().replaceAll("-", "_");
    }

    static new()
    {
        return new jsPsychWebgazerRecalibratePlugin(50, 200, "Please recalibrate.", false, true);
    }

    static newRenderer(): HTMLElement
    {
        let elem = document.createElement("canvas");
        elem.className = "w-100 h-100";
        elem.width = 800;
        elem.height = 450;
        elem.id = jsPsychWebgazerRecalibratePlugin.getStringName()+"_renderer";
        return elem;
    }

    static getStringName(): string
    {
        return "jsPsychWebgazerRecalibrate";
    }

    newProperties(): HTMLElement
    {
        let inner =
        `<div class="mb-3">
            <label for="${jsPsychWebgazerRecalibratePlugin.getStringName()}_threshold" class="form-label">Threshold</label>
            <input type="number" min="0" max="100" class="form-control" id="${jsPsychWebgazerRecalibratePlugin.getStringName()}_threshold" value="${this.threshold}">
        </div>
        <div class="mb-3">
            <label for="${jsPsychWebgazerRecalibratePlugin.getStringName()}_roi" class="form-label">ROI</label>
            <input type="number" class="form-control" id="${jsPsychWebgazerRecalibratePlugin.getStringName()}_roi" value="${this.roi}">
        </div>
        <div class="mb-3">
            <label for="${jsPsychWebgazerRecalibratePlugin.getStringName()}_message" class="form-label">Recalibration instructions</label>
            <textarea class="form-control" id="${jsPsychWebgazerRecalibratePlugin.getStringName()}_message" rows="2">${this.message}</textarea>
        </div>
        <div class="form-check">
            <input class="form-check-input" type="checkbox" value="" id="${jsPsychWebgazerRecalibratePlugin.getStringName()}_rcp_chk" ${this.rcp ? "checked" : ""}>
            <label class="form-check-label" for="${jsPsychWebgazerRecalibratePlugin.getStringName()}_rcp_chk">
                Randomize Calibration Points
            </label>
        </div>
        <div class="form-check">
            <input class="form-check-input" type="checkbox" value="" id="${jsPsychWebgazerRecalibratePlugin.getStringName()}_ctc_chk" ${this.ctc ? "checked" : ""}>
            <label class="form-check-label" for="${jsPsychWebgazerRecalibratePlugin.getStringName()}_ctc_chk">
                Click to Calibrate
            </label>
        </div>`;
        let elem = document.createElement("div");
        elem.innerHTML = inner;
        return elem;
    }

    codegen(): string
    {
        let validate = `${this.id}_validate`;
        let recal = `${this.id}_recalibrate`;
        let msg = `${this.id}_message`;
        let cond = `${this.id}`;
        return `const ${validate} = {type: jsPsychWebgazerValidate, roi_radius: ${this.roi}, data: {task: "validate"}};
                const ${msg} = {type: jsPsychHtmlButtonResponse, stimulus: \`${this.message.replaceAll("`", "\\`")}\`, choices: ["Continue"]};
                const ${recal} = {type: jsPsychWebgazerCalibrate, randomize_calibration_order: ${this.rcp}, calibration_mode: ${this.ctc ? `"click"` : `"view"`}};
                const ${cond} =
                {
                    timeline: [${msg}, ${recal}, ${validate}],
                    conditional_function: () => {
                        const last = jsPsych.data.get().filter({task: "validate"}).last(1).values()[0];
                        if(!last)
                        {
                            return false;
                        }
                        return last.percent_in_roi.reduce((a, b) => {return a + b;}, 0)/last.percent_in_roi.length < ${this.threshold};
                    }
                };
                const ${this.id} = {timeline: [${validate}, ${cond}]};`;
    }

    render()
    {
        let rend = document.getElementById(jsPsychWebgazerRecalibratePlugin.getStringName()+"_renderer") as HTMLCanvasElement;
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
        let n = jsPsychWebgazerRecalibratePlugin.getStringName();

        let thr = document.getElementById(`${n}_threshold`) as HTMLInputElement;
        if(!thr)
        {
            return;
        }
        thr.oninput = () => {
            this.threshold = parseInt(thr.value) || 0;
            this.render();
        };

        let roi_input = document.getElementById(`${n}_roi`) as HTMLInputElement;
        if(!roi_input)
        {
            return;
        }
        roi_input.oninput = () => {
            this.roi = parseInt(roi_input.value) || 0;
            this.render();
        };

        let msg_area = document.getElementById(`${n}_message`) as HTMLTextAreaElement;
        if(!msg_area)
        {
            return;
        }
        msg_area.onchange = () => {
            this.message = msg_area.value;
            this.render();
        };

        let rcp_chk = document.getElementById(`${n}_rcp_chk`) as HTMLInputElement;
        if(!rcp_chk)
        {
            return;
        }
        rcp_chk.onchange = () => {
            this.rcp = rcp_chk.checked;
            this.render();
        };

        let ctc_chk = document.getElementById(`${n}_ctc_chk`) as HTMLInputElement;
        if(!ctc_chk)
        {
            return;
        }
        ctc_chk.onchange = () => {
            this.ctc = ctc_chk.checked;
            this.render();
        };

        this.render();
    }
}