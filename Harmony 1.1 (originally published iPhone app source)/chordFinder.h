//
//  chordFinder.h
//


#import "musicModel.h"

@interface chordFinder : NSObject {
musicModel * music;
}

-(NSMutableArray *) findChords: (NSArray *) chord;
-(chordFinder*) init;
-(int) noteInChord: (int) currentKeyReference andPosition: (NSString *) position andChord: (NSArray *) chord;	
@end
