import ChongqingTheme from "./chongqing/theme";
import ChengduTheme from "./chengdu/theme";
import HongkongTheme from "./hongkong/theme";
import BeijingTheme from "./beijing/theme";
import BeijingOldTheme from "./beijing-old/theme";
import TokyoTheme from "./tokyo/theme";
import ShanghaiTheme from "./shanghai/theme";
import GuangzhouTheme from "./guangzhou/theme";
import SingaporeTheme from "./singapore/theme";
import ShenzhenTheme from "./shenzhen/theme";
import CrTheme from "./cr/theme";
import LondonTheme from "./london/theme";
import type Theme from "../../interfaces/theme";

const themes: [string, Theme][] = [
  ["themes.chongqing", ChongqingTheme],
  ["themes.chengdu", ChengduTheme],
  ["themes.hongkong", HongkongTheme],
  ["themes.beijing", BeijingTheme],
  ["themes.beijingOld", BeijingOldTheme],
  ["themes.tokyo-metro", TokyoTheme],
  ["themes.shanghai", ShanghaiTheme],
  ["themes.guangzhou", GuangzhouTheme],
  ["themes.singapore", SingaporeTheme],
  ["themes.shenzhen", ShenzhenTheme],
  ["themes.cr", CrTheme],
  ["themes.london", LondonTheme],
];

export default themes;
