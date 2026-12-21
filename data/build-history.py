"""Historical NAME candidates, not legal successor mappings. Python 3.10+."""
from pathlib import Path
import zipfile,gzip,csv,io,sys,collections,json
D=Path(sys.argv[1]); H=Path(sys.argv[2]);H.mkdir(parents=True,exist_ok=True)
def zrows(path,member,sep):
 with zipfile.ZipFile(path) as z, z.open(member) as f:
  for line in f: yield line.rstrip(b'\r\n').split(sep)
M=collections.Counter(); targets=set(); nations={}
with gzip.open(H/'geonames-history-candidates.tsv.gz','wb',compresslevel=5) as o:
 o.write(b'alternate_id\tgeonames_id\tlanguage\tattested_name\tpreferred\tshort\tcolloquial\thistoric_flag\tfrom_verbatim\tto_verbatim\tpolicy\n')
 for p in zrows(D/'aliases.zip','alternateNamesV2.txt',b'\t'):
  if len(p)!=10: raise ValueError('GeoNames alternateNamesV2 schema drift')
  a,g,l,n,pf,sh,cl,h,fr,to=p
  if not n or l in (b'post',b'iata',b'icao',b'faac',b'link',b'wkdt',b'abbr'):continue
  typ=b'historic_flag' if h==b'1' else b'fr_1793_attestation' if l==b'fr_1793' else b'dated_alias_unverified_history' if (fr or to) else None
  if typ:
   o.write(b'\t'.join(p+[typ])+b'\n'); targets.add(g); M[typ.decode()]+=1
M['distinct_geonames_alias_target_ids']=len(targets)
with gzip.open(H/'geonames-history-targets.tsv.gz','wb',compresslevel=5) as o:
 o.write(b'geonames_id\tcurrent_index_name\tupstream_current_country_code\tfeature_class\tfeature_code\tadmin1\tadmin2\n')
 for p in zrows(D/'geonames.zip','allCountries.txt',b'\t'):
  if len(p)!=19:raise ValueError('GeoNames allCountries schema drift')
  if p[0] in targets:
   targets.remove(p[0]);o.write(b'\t'.join(p[k] for k in (0,1,8,6,7,10,11))+b'\n')
   nations[p[8]]=nations.get(p[8],0)+1
with (H/'geonames-coverage.tsv').open('wb') as o:
 o.write(b'upstream_country_code\tlinked_feature_ids\n')
 for k,v in sorted(nations.items()):o.write(k+b'\t'+str(v).encode()+b'\n')
M['unlinked_geonames_ids']=len(targets);M['geonames_country_codes_with_linked_candidates']=sum(bool(k) for k in nations)
if targets:(H/'geonames-unlinked-ids.txt').write_bytes(b'\n'.join(sorted(targets))+b'\n')
us=D/'gnis-all.zip'
if us.exists():
 def gnrows():
  with zipfile.ZipFile(us) as z,z.open('Text/AllNames_National.txt') as raw:
   f=io.TextIOWrapper(raw,encoding='utf-8-sig',newline='')
   yield from csv.DictReader(f,delimiter='|')
 rawrefs=set()
 with gzip.open(H/'gnis-variant-attestations.tsv.gz','wt',encoding='utf-8',newline='',compresslevel=5) as o:
  w=csv.writer(o,delimiter='\t',lineterminator='\n');w.writerow('gnis_feature_id variant_name source_originator title source_url source_publication_date source_ending_date database_record_created citation_source_id policy'.split())
  for r in gnrows():
   if r['feature_name_official']!='Variant':M['gnis_other_source_rows']+=1;continue
   w.writerow([r[k] for k in ('feature_id','feature_name','sourceoriginator','title','sourceurl','publicationdate','ending_date','date_created','citationsourceid')]+['variant_attestation_not_rename'])
   rawrefs.add(r['feature_id']);M['gnis_variant_attestation_rows']+=1
 M['gnis_ids_with_variant_rows']=len(rawrefs)
 with gzip.open(H/'gnis-variant-lookup-official.tsv.gz','wt',encoding='utf-8',newline='',compresslevel=5) as o:
  w=csv.writer(o,delimiter='\t',lineterminator='\n');w.writerow(['gnis_feature_id','official_name'])
  for r in gnrows():
   k=r['feature_id']
   if k in rawrefs and r['feature_name_official']=='Official':
    w.writerow([k,r['feature_name']]);rawrefs.remove(k);M['gnis_variant_ids_with_official_name']+=1
 M['gnis_variant_ids_without_official_name']=len(rawrefs)
(H/'counts.json').write_text(json.dumps(M,indent=2)+'\n')
print(M)
