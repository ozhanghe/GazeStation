export default class Plugin
{
    id = "";
    newProperties(): HTMLElement
    {
        throw new Error("Undefined newProperties, "+this.id);
    }

    codegen(): string
    {
        return "";
    }

    init()
    {

    }

    static new()
    {
        return new Plugin();
    }

    static newRenderer(): HTMLElement
    {
        let elem = document.createElement("div");
        return elem;
    }

    static getStringName(): string
    {
        return "none";
    }
}