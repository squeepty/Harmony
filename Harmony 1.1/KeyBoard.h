//
//  KeyBoard.h
//

#import "chord.h"
#import "key.h"
#import "musicModel.h"

@interface KeyBoard : NSObject {
	musicModel *music;
	NSMutableArray *keys;

}
-(KeyBoard*) init;
-(void) cleanup;

-(void) displayChord: (chord*) inChord andKey: (int) inKey andView: (UIView*) inView;
@end
