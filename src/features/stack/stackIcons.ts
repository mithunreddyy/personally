// The stack logos, imported by name so they ship inside the app and the prerendered HTML. Drawn from files at
// run time (as CSS masks), WebKit asked for them again on repaint under the service worker and left them blank
import apacheairflow from '../../assets/stack/apacheairflow.svg?raw';
import apachecassandra from '../../assets/stack/apachecassandra.svg?raw';
import apachespark from '../../assets/stack/apachespark.svg?raw';
import aws from '../../assets/stack/aws.svg?raw';
import azure from '../../assets/stack/azure.svg?raw';
import databricks from '../../assets/stack/databricks.svg?raw';
import docker from '../../assets/stack/docker.svg?raw';
import githubactions from '../../assets/stack/githubactions.svg?raw';
import jest from '../../assets/stack/jest.svg?raw';
import googlecloud from '../../assets/stack/googlecloud.svg?raw';
import huggingface from '../../assets/stack/huggingface.svg?raw';
import langchain from '../../assets/stack/langchain.svg?raw';
import langgraph from '../../assets/stack/langgraph.svg?raw';
import mongodb from '../../assets/stack/mongodb.svg?raw';
import postgresql from '../../assets/stack/postgresql.svg?raw';
import python from '../../assets/stack/python.svg?raw';
import pytorch from '../../assets/stack/pytorch.svg?raw';
import redis from '../../assets/stack/redis.svg?raw';
import tensorflow from '../../assets/stack/tensorflow.svg?raw';
import terraform from '../../assets/stack/terraform.svg?raw';
import typescript from '../../assets/stack/typescript.svg?raw';
import react from '../../assets/stack/react.svg?raw';
import tailwindcss from '../../assets/stack/tailwindcss.svg?raw';
import confluence from '../../assets/stack/confluence.svg?raw';
import dbt from '../../assets/stack/dbt.svg?raw';
import express from '../../assets/stack/express.svg?raw';
import fastapi from '../../assets/stack/fastapi.svg?raw';
import git from '../../assets/stack/git.svg?raw';
import github from '../../assets/stack/github.svg?raw';
import googlebigquery from '../../assets/stack/googlebigquery.svg?raw';
import javascript from '../../assets/stack/javascript.svg?raw';
import jira from '../../assets/stack/jira.svg?raw';
import nodedotjs from '../../assets/stack/nodedotjs.svg?raw';

export interface StackIconShape {
  viewBox: string;
  body: string;
}

/** A logo file as its viewBox and shapes, with the brand colours and title taken off so it wears the tile's ink */
function shape(file: string): StackIconShape | undefined {
  const viewBox = file.match(/viewBox="([^"]+)"/)?.[1];
  if (!viewBox) return undefined;
  const body = file
    .replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '')
    .replace(/<title>[\s\S]*?<\/title>/g, '')
    .replace(/\sfill="(?!none)[^"]*"/g, '')
    .trim();
  return { viewBox, body };
}

// Skill name in content/skills.md -> its logo
const ICONS: Record<string, StackIconShape | undefined> = {
  TypeScript: shape(typescript),
  Python: shape(python),
  LangChain: shape(langchain),
  LangGraph: shape(langgraph),
  'Hugging Face': shape(huggingface),
  PyTorch: shape(pytorch),
  TensorFlow: shape(tensorflow),
  PySpark: shape(apachespark),
  Databricks: shape(databricks),
  Airflow: shape(apacheairflow),
  PostgreSQL: shape(postgresql),
  MongoDB: shape(mongodb),
  Redis: shape(redis),
  Cassandra: shape(apachecassandra),
  AWS: shape(aws),
  GCP: shape(googlecloud),
  Azure: shape(azure),
  Docker: shape(docker),
  Terraform: shape(terraform),
  'GitHub Actions': shape(githubactions),
  Jest: shape(jest),
  React: shape(react),
  'Tailwind CSS': shape(tailwindcss),
  BigQuery: shape(googlebigquery),
  dbt: shape(dbt),
  'Node.js': shape(nodedotjs),
  'Express.js': shape(express),
  FastAPI: shape(fastapi),
  JavaScript: shape(javascript),
  Git: shape(git),
  GitHub: shape(github),
  Jira: shape(jira),
  Confluence: shape(confluence),
};

export const stackIcon = (skill: string) => ICONS[skill];
