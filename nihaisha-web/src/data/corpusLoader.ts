import shanghan from './corpus/shanghan_full.json';
import jingui from './corpus/jingui_full.json';
import neijing from './corpus/neijing_full.json';
import bencao from './corpus/bencao_full.json';
import zhenjiu from './corpus/zhenjiu_full.json';
import tianji_tianji from './corpus/tianji_tianji_full.json';
import tianji_renjian from './corpus/tianji_renjian_full.json';
import tianji_dimai from './corpus/tianji_dimai_full.json';
import hantang_fangji from './corpus/hantang_fangji_full.json';
import zhongjing from './corpus/zhongjing_xinfan_full.json';

export interface CorpusSection {
  id: string;
  title: string;
  startPage: number;
  endPage: number;
  content: string;
}

export const fullCorpusMap: { [key: string]: CorpusSection[] } = {
  'shanghan': shanghan as CorpusSection[],
  'jingui': jingui as CorpusSection[],
  'neijing': neijing as CorpusSection[],
  'bencao': bencao as CorpusSection[],
  'zhenjiu': zhenjiu as CorpusSection[],
  'tianji-tianji': tianji_tianji as CorpusSection[],
  'tianji-renjian': tianji_renjian as CorpusSection[],
  'tianji-dimai': tianji_dimai as CorpusSection[],
  'guoxuetang': zhongjing as CorpusSection[],
  'hantang': hantang_fangji as CorpusSection[]
};
