import { PDFDocument } from 'pdf-lib';

export interface PDFMetadata {
  Title?: string;
  Author?: string;
  Subject?: string;
  Keywords?: string;
  Creator?: string;
  Producer?: string;
  CreationDate?: Date;
  ModDate?: Date;
}

export async function extractMetadata(_pdfBytes: Uint8Array): Promise<PDFMetadata> {
  // pdf-lib does not provide a way to read existing metadata
  // This is a limitation of the library - we can only set metadata, not read it
  return {
    Title: undefined,
    Author: undefined,
    Subject: undefined,
    Keywords: undefined,
    Creator: undefined,
    Producer: undefined,
    CreationDate: undefined,
    ModDate: undefined,
  };
}

export async function sanitizeMetadata(
  pdfBytes: Uint8Array,
  options: {
    stripAll?: boolean;
    customMetadata?: Partial<PDFMetadata>;
  } = {}
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);

  if (options.stripAll !== false) {
    // Strip all standard metadata fields
    pdfDoc.setTitle('');
    pdfDoc.setAuthor('');
    pdfDoc.setSubject('');
    pdfDoc.setKeywords([]);
    pdfDoc.setCreator('');
    pdfDoc.setProducer('');
    pdfDoc.setCreationDate(new Date(0));
    pdfDoc.setModificationDate(new Date(0));
  }

  // Apply any custom metadata if provided
  if (options.customMetadata) {
    if (options.customMetadata.Title) pdfDoc.setTitle(options.customMetadata.Title);
    if (options.customMetadata.Author) pdfDoc.setAuthor(options.customMetadata.Author);
    if (options.customMetadata.Subject) pdfDoc.setSubject(options.customMetadata.Subject);
    if (options.customMetadata.Keywords) pdfDoc.setKeywords([options.customMetadata.Keywords]);
    if (options.customMetadata.Creator) pdfDoc.setCreator(options.customMetadata.Creator);
    if (options.customMetadata.Producer) pdfDoc.setProducer(options.customMetadata.Producer);
    if (options.customMetadata.CreationDate) pdfDoc.setCreationDate(options.customMetadata.CreationDate);
    if (options.customMetadata.ModDate) pdfDoc.setModificationDate(options.customMetadata.ModDate);
  }

  return pdfDoc.save({ useObjectStreams: false });
}

export async function getMetadataFields(pdfBytes: Uint8Array): Promise<Record<string, string | undefined>> {
  const metadata = await extractMetadata(pdfBytes);
  return {
    Title: metadata.Title,
    Author: metadata.Author,
    Subject: metadata.Subject,
    Keywords: metadata.Keywords,
    Creator: metadata.Creator,
    Producer: metadata.Producer,
    CreationDate: metadata.CreationDate?.toISOString(),
    ModDate: metadata.ModDate?.toISOString(),
  };
}