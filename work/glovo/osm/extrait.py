# Extraction des données OpenStreetMap (via Overture Maps, release 2026-11-18.0, miroir AWS officiel)
# Zone : Genève → Sion. Écrit des GeoJSON légers pour le rendu de la carte.
import duckdb, json, sys
R='s3://overturemaps-us-west-2/release/2026-11-18.0'
B=(5.95,45.95,7.62,46.65)  # xmin, ymin, xmax, ymax
con=duckdb.connect(); con.execute("INSTALL spatial; LOAD spatial; INSTALL httpfs; LOAD httpfs; SET s3_region='us-west-2';")
w=f"bbox.xmin<{B[2]} AND bbox.xmax>{B[0]} AND bbox.ymin<{B[3]} AND bbox.ymax>{B[1]}"
def dump(q,f):
    rows=con.execute(q).fetchall()
    feats=[{'type':'Feature','properties':{k:v for k,v in zip(cols,r[1:])},'geometry':json.loads(r[0])} for r in rows] if rows else []
    json.dump({'type':'FeatureCollection','features':feats},open(f,'w')); print(f,len(feats)); sys.stdout.flush()
cols=['classe','nom']
dump(f"""SELECT ST_AsGeoJSON(ST_SimplifyPreserveTopology(geometry,0.0004)), class, names.primary FROM read_parquet('{R}/theme=transportation/type=segment/*',hive_partitioning=1)
 WHERE {w} AND subtype='road' AND class IN ('motorway','trunk','primary','secondary')""",'routes.geojson')
dump(f"""SELECT ST_AsGeoJSON(ST_SimplifyPreserveTopology(geometry,0.0003)), class, names.primary FROM read_parquet('{R}/theme=base/type=water/*',hive_partitioning=1)
 WHERE {w} AND (subtype IN ('lake','reservoir') OR class IN ('lake','river')) AND ST_Area(geometry)>0.0000005 OR ({w} AND class='river' AND names.primary IN ('Rhône','Le Rhône','Rhone'))""",'eau.geojson')
dump(f"""SELECT ST_AsGeoJSON(geometry), subtype, names.primary FROM read_parquet('{R}/theme=divisions/type=division/*',hive_partitioning=1)
 WHERE {w} AND subtype IN ('locality') AND names.primary IN ('Genève','Lausanne','Montreux','Martigny','Sion','Vevey','Nyon','Morges','Sierre','Monthey','Aigle','Fribourg','Neuchâtel','Évian-les-Bains','Thonon-les-Bains','Yverdon-les-Bains','Bulle','Annemasse','Saint-Maurice','Villeneuve')""",'villes.geojson')
