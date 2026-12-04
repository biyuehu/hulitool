import axios from "axios";
import { obj } from "../function";

const API_IAL: string = "https://hotaru.icu/api/";
const API_HULIAPI: string = "https://api.hotaru.icu/api/";

export const getHitokoto = () => {
  return axios.get(`${API_IAL}hitokoto/v2/`);
};

export const getSeimg = () => {
  return axios.get(`${API_IAL}seimg/v2/`);
};

export const getMcmotd = (data: obj) => {
  return axios.get(`${API_HULIAPI}${data.type === "be" ? "motdpe" : "motd"}`, {
    params: data,
  });
};

export const getMcskin = (data: obj) => {
  return axios.get(`${API_HULIAPI}mcskin`, { params: data });
};

export const getStat = (id: string, type?: number) => {
  const total: string = `${API_HULIAPI}stat?op=query&name=`,
    day: string = `${API_HULIAPI}stat?op=queryday&name=`;
  return axios.post(`${type ? day : total}${id}`);
};
