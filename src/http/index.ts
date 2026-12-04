import axios from "axios";
import { obj } from "../function";

const API_BASE: string = "https://i.arimuraromi.com/api/";

export const getHitokoto = () => {
  return axios.get(`${API_BASE}hitokoto`);
};

export const getSeimg = () => {
  return axios.get(`${API_BASE}seimg`);
};

export const getMcmotd = (data: obj) => {
  const endpoint = data.type === "be" ? "motdbe" : "motd";
  const host = encodeURIComponent(String(data.host ?? ""));
  const port = data.port ? `/${data.port}` : "";
  return axios.get(`${API_BASE}utils/${endpoint}/${host}${port}`);
};

export const getMcskin = (data: obj) => {
  const name = encodeURIComponent(String(data.name ?? ""));
  return axios.get(`${API_BASE}utils/mcskin/${name}`);
};

export const getStat = (id: string, type?: number) => {
  const url = `${API_BASE}utils/view/${encodeURIComponent(id)}`;
  return type ? axios.get(url) : axios.post(url);
};
