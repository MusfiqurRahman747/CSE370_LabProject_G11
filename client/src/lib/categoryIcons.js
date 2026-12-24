import { TbBike, TbDevices, TbFridge, TbHammer, TbSofa, TbTool } from "react-icons/tb";

const icons = {
  bicycle: TbBike,
  electronics: TbDevices,
  furniture: TbSofa,
  "general maintenance": TbTool,
  "home appliances": TbFridge,
};

export const categoryIcon = (name) => icons[String(name ?? "").toLowerCase()] ?? TbHammer;
